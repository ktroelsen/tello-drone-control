import { EventEmitter } from 'events';
import dgram from 'dgram';
import ffmpeg from 'fluent-ffmpeg';
import { path as ffmpegPath } from '@ffmpeg-installer/ffmpeg';
import { PassThrough } from 'stream';
import * as fs from 'fs';
import * as path from 'path';

// Set FFmpeg path
ffmpeg.setFfmpegPath(ffmpegPath);

export interface VideoDecoderOptions {
    port?: number;
    quality?: number;  // JPEG quality 1-100
    width?: number;
    height?: number;
    frameRate?: number; // Limit output frame rate (0 = no limit)
}

export interface VideoFrame {
    data: Buffer;
    timestamp: number;
    width: number;
    height: number;
    format: 'jpeg';
}

export class VideoDecoder extends EventEmitter {
    private udpSocket: dgram.Socket;
    private port: number;
    private quality: number;
    private width: number;
    private height: number;
    private frameRate: number;
    private ffmpegProcess: any;
    private inputStream: PassThrough;
    private isRunning: boolean = false;
    private frameBuffer: Buffer = Buffer.alloc(0);
    private lastFrameTime: number = 0;

    // Recording
    private isRecording: boolean = false;
    private recordingStream: fs.WriteStream | null = null;
    private recordingPath: string | null = null;
    private recordingFrames: number = 0;

    constructor(options: VideoDecoderOptions = {}) {
        super();

        this.port = options.port || 11111;
        this.quality = options.quality || 80;
        this.width = options.width || 960;
        this.height = options.height || 720;
        this.frameRate = options.frameRate || 0; // 0 = no limit (full ~30fps)

        this.udpSocket = dgram.createSocket('udp4');
        this.inputStream = new PassThrough();

        this.setupUdpSocket();
    }

    private setupUdpSocket(): void {
        this.udpSocket.on('message', (msg) => {
            if (this.isRunning) {
                // Feed H.264 data to input stream
                this.inputStream.write(msg);
            }
        });

        this.udpSocket.on('error', (err) => {
            console.error('UDP socket error:', err);
            this.emit('error', err);
        });
    }

    public start(): Promise<void> {
        return new Promise((resolve, reject) => {
            try {
                // Bind UDP socket
                this.udpSocket.bind(this.port, () => {
                    console.log(`VideoDecoder listening on UDP port ${this.port}`);
                    this.isRunning = true;
                    this.startDecoding();
                    resolve();
                });
            } catch (error) {
                reject(error);
            }
        });
    }

    private startDecoding(): void {
        // FFmpeg command to decode H.264 -> JPEG frames
        this.ffmpegProcess = ffmpeg(this.inputStream)
            .inputFormat('h264')
            .inputOptions([
                '-fflags nobuffer',
                '-flags low_delay',
                '-strict experimental',
                '-analyzeduration 0',
                '-probesize 32'
            ])
            .outputFormat('image2pipe')
            .outputOptions([
                '-vcodec mjpeg',
                `-q:v ${Math.round((100 - this.quality) / 10)}`, // Convert quality to FFmpeg scale (1-10, lower is better)
                `-s ${this.width}x${this.height}`,
                '-f image2pipe'
            ]);

        // Apply frame rate limiting if specified
        if (this.frameRate > 0) {
            this.ffmpegProcess.outputOptions([`-r ${this.frameRate}`]);
        }

        // Handle output frames
        const outputStream = new PassThrough();
        this.ffmpegProcess.pipe(outputStream);

        outputStream.on('data', (chunk: Buffer) => {
            this.frameBuffer = Buffer.concat([this.frameBuffer, chunk]);
            this.processFrameBuffer();
        });

        this.ffmpegProcess.on('error', (err: Error) => {
            console.error('FFmpeg error:', err.message);
            this.emit('error', err);
        });

        this.ffmpegProcess.on('start', (commandLine: string) => {
            console.log('FFmpeg started:', commandLine);
            this.emit('started');
        });

        this.ffmpegProcess.on('end', () => {
            console.log('FFmpeg process ended');
            this.emit('stopped');
        });
    }

    private processFrameBuffer(): void {
        // JPEG format: starts with FF D8, ends with FF D9
        const jpegStart = Buffer.from([0xFF, 0xD8]);
        const jpegEnd = Buffer.from([0xFF, 0xD9]);

        let startIndex = this.frameBuffer.indexOf(jpegStart);

        while (startIndex !== -1) {
            const endIndex = this.frameBuffer.indexOf(jpegEnd, startIndex + 2);

            if (endIndex !== -1) {
                // Extract complete JPEG frame
                const frameData = this.frameBuffer.slice(startIndex, endIndex + 2);

                // Create frame object
                const frame: VideoFrame = {
                    data: frameData,
                    timestamp: Date.now(),
                    width: this.width,
                    height: this.height,
                    format: 'jpeg'
                };

                // Emit frame
                this.emit('frame', frame);
                this.lastFrameTime = Date.now();

                // Handle recording
                if (this.isRecording && this.recordingStream) {
                    this.recordFrame(frame);
                }

                // Remove processed frame from buffer
                this.frameBuffer = this.frameBuffer.slice(endIndex + 2);
                startIndex = this.frameBuffer.indexOf(jpegStart);
            } else {
                // Incomplete frame, wait for more data
                break;
            }
        }

        // Clean up buffer if it gets too large (prevent memory leak)
        if (this.frameBuffer.length > 1024 * 1024) { // 1MB
            console.warn('Frame buffer overflow, clearing...');
            this.frameBuffer = Buffer.alloc(0);
        }
    }

    // Screenshot functionality
    public async takeScreenshot(filename?: string): Promise<string> {
        return new Promise((resolve, reject) => {
            if (!this.isRunning) {
                reject(new Error('Decoder is not running'));
                return;
            }

            // Create screenshots directory if it doesn't exist
            const screenshotDir = path.join(process.cwd(), 'screenshots');
            if (!fs.existsSync(screenshotDir)) {
                fs.mkdirSync(screenshotDir, { recursive: true });
            }

            // Generate filename if not provided
            const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
            const screenshotPath = path.join(
                screenshotDir,
                filename || `tello_screenshot_${timestamp}.jpg`
            );

            // Wait for next frame
            const onFrame = (frame: VideoFrame) => {
                try {
                    fs.writeFileSync(screenshotPath, frame.data);
                    console.log(`Screenshot saved: ${screenshotPath}`);
                    this.removeListener('frame', onFrame);
                    resolve(screenshotPath);
                } catch (error) {
                    this.removeListener('frame', onFrame);
                    reject(error);
                }
            };

            this.once('frame', onFrame);

            // Timeout after 5 seconds
            setTimeout(() => {
                this.removeListener('frame', onFrame);
                reject(new Error('Screenshot timeout'));
            }, 5000);
        });
    }

    // Recording functionality
    public startRecording(filename?: string): string {
        if (this.isRecording) {
            throw new Error('Already recording');
        }

        // Create recordings directory if it doesn't exist
        const recordingDir = path.join(process.cwd(), 'recordings');
        if (!fs.existsSync(recordingDir)) {
            fs.mkdirSync(recordingDir, { recursive: true });
        }

        // Generate filename if not provided
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        this.recordingPath = path.join(
            recordingDir,
            filename || `tello_recording_${timestamp}.mjpeg`
        );

        this.recordingStream = fs.createWriteStream(this.recordingPath);
        this.isRecording = true;
        this.recordingFrames = 0;

        console.log(`Recording started: ${this.recordingPath}`);
        this.emit('recordingStarted', this.recordingPath);

        return this.recordingPath;
    }

    private recordFrame(frame: VideoFrame): void {
        if (this.recordingStream && this.isRecording) {
            this.recordingStream.write(frame.data);
            this.recordingFrames++;
        }
    }

    public stopRecording(): { path: string; frames: number } | null {
        if (!this.isRecording || !this.recordingStream || !this.recordingPath) {
            return null;
        }

        return new Promise((resolve, reject) => {
            const path = this.recordingPath!;
            const frames = this.recordingFrames;

            this.recordingStream!.end(() => {
                this.isRecording = false;
                this.recordingStream = null;
                this.recordingPath = null;

                console.log(`Recording stopped: ${path} (${frames} frames)`);
                this.emit('recordingStopped', { path, frames });

                resolve({ path, frames });
            });
        }) as any;
    }

    // Quality adjustment
    public setQuality(quality: number): void {
        if (quality < 1 || quality > 100) {
            throw new Error('Quality must be between 1 and 100');
        }
        this.quality = quality;
        console.log(`Video quality set to ${quality}`);

        // Restart decoding with new quality
        if (this.isRunning) {
            this.restartDecoding();
        }
    }

    private restartDecoding(): void {
        if (this.ffmpegProcess) {
            this.ffmpegProcess.kill('SIGKILL');
        }
        this.frameBuffer = Buffer.alloc(0);
        this.startDecoding();
    }

    public getStats(): {
        isRunning: boolean;
        isRecording: boolean;
        quality: number;
        resolution: string;
        frameRate: number;
        lastFrameTime: number;
        recordingFrames: number;
    } {
        return {
            isRunning: this.isRunning,
            isRecording: this.isRecording,
            quality: this.quality,
            resolution: `${this.width}x${this.height}`,
            frameRate: this.frameRate,
            lastFrameTime: this.lastFrameTime,
            recordingFrames: this.recordingFrames
        };
    }

    public stop(): void {
        this.isRunning = false;

        // Stop recording if active
        if (this.isRecording) {
            this.stopRecording();
        }

        // Kill FFmpeg process
        if (this.ffmpegProcess) {
            this.ffmpegProcess.kill('SIGKILL');
            this.ffmpegProcess = null;
        }

        // Close UDP socket
        if (this.udpSocket) {
            this.udpSocket.close();
        }

        // Clear streams
        if (this.inputStream) {
            this.inputStream.end();
        }

        this.frameBuffer = Buffer.alloc(0);
        console.log('VideoDecoder stopped');
    }
}

export default VideoDecoder;
