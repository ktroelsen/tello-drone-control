import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import path from 'path';
import { fileURLToPath } from 'url';
import TelloService from './services/telloService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class TelloWebServer {
    private app: express.Application;
    private server: any;
    private io: Server;
    private telloService: TelloService;
    private port: number = 3000;

    constructor() {
        this.app = express();
        this.server = createServer(this.app);
        this.io = new Server(this.server);
        this.telloService = new TelloService();
        
        this.setupExpress();
        this.setupSocketIO();
        this.setupTelloEvents();
    }

    private setupExpress() {
        // Serve static files from public directory
        this.app.use(express.static(path.join(__dirname, '../public')));
        
        // Serve index.html at root
        this.app.get('/', (req, res) => {
            res.sendFile(path.join(__dirname, '../public/index.html'));
        });
    }

    private setupSocketIO() {
        this.io.on('connection', (socket) => {
            console.log('Client connected:', socket.id);

            // Handle drone connection
            socket.on('connect_drone', async () => {
                try {
                    const connected = await this.telloService.connect();
                    if (connected) {
                        socket.emit('connected');
                        console.log('Drone connected successfully');
                    } else {
                        socket.emit('error', 'Failed to connect to drone');
                    }
                } catch (error) {
                    const errorMessage = error instanceof Error ? error.message : 'Unknown connection error';
                    socket.emit('error', 'Connection error: ' + errorMessage);
                }
            });

            // Handle drone disconnection
            socket.on('disconnect_drone', () => {
                this.telloService.disconnect();
                socket.emit('disconnected');
                console.log('Drone disconnected');
            });

            // Handle drone commands
            socket.on('drone_command', async (data) => {
                try {
                    await this.executeCommand(data.command, data.params);
                    socket.emit('commandResponse', 'Command executed: ' + data.command);
                } catch (error) {
                    const errorMessage = error instanceof Error ? error.message : 'Unknown command error';
                    socket.emit('error', 'Command error: ' + errorMessage);
                }
            });

            // Handle client disconnection
            socket.on('disconnect', () => {
                console.log('Client disconnected:', socket.id);
            });
        });
    }

    private setupTelloEvents() {
        // Forward telemetry data to all connected clients
        this.telloService.on('stateUpdate', (state) => {
            this.io.emit('telemetry', state);
        });

        // Forward video frames to all connected clients
        this.telloService.on('videoFrame', (frameData) => {
            this.io.emit('videoFrame', {
                data: frameData.toString('base64'),
                timestamp: Date.now()
            });
        });

        // Forward command responses
        this.telloService.on('commandResponse', (response) => {
            this.io.emit('commandResponse', response);
        });

        // Forward errors
        this.telloService.on('error', (error) => {
            this.io.emit('error', error.message);
        });
    }

    private async executeCommand(command: string, params: any = {}) {
        switch (command) {
            case 'takeoff':
                await this.telloService.takeOff();
                break;
            
            case 'land':
                await this.telloService.land();
                break;
            
            case 'emergency':
                await this.telloService.emergency();
                break;
            
            case 'move':
                const { direction, distance } = params;
                switch (direction) {
                    case 'forward':
                        await this.telloService.moveForward(distance);
                        break;
                    case 'back':
                        await this.telloService.moveBack(distance);
                        break;
                    case 'left':
                        await this.telloService.moveLeft(distance);
                        break;
                    case 'right':
                        await this.telloService.moveRight(distance);
                        break;
                    case 'up':
                        await this.telloService.moveUp(distance);
                        break;
                    case 'down':
                        await this.telloService.moveDown(distance);
                        break;
                }
                break;
            
            case 'rotate':
                const { direction: rotDir, degrees } = params;
                if (rotDir === 'cw') {
                    await this.telloService.rotateClockwise(degrees);
                } else {
                    await this.telloService.rotateCounterClockwise(degrees);
                }
                break;
            
            case 'flip':
                const { direction: flipDir } = params;
                switch (flipDir) {
                    case 'forward':
                        await this.telloService.flipForward();
                        break;
                    case 'back':
                        await this.telloService.flipBack();
                        break;
                    case 'left':
                        await this.telloService.flipLeft();
                        break;
                    case 'right':
                        await this.telloService.flipRight();
                        break;
                }
                break;
            
            case 'setSpeed':
                await this.telloService.setSpeed(params.speed);
                break;
            
            case 'startVideo':
                await this.telloService.startVideoStream();
                break;
            
            case 'stopVideo':
                await this.telloService.stopVideoStream();
                break;
            
            default:
                throw new Error('Unknown command: ' + command);
        }
    }

    public start() {
        this.server.listen(this.port, () => {
            console.log(`🚁 Tello Control Server running on http://localhost:${this.port}`);
            console.log('📱 Open your browser to control the drone');
            console.log('🎮 Keyboard controls:');
            console.log('   WASD - Move');
            console.log('   QE - Rotate');
            console.log('   Space - Takeoff');
            console.log('   Ctrl+Space - Land');
            console.log('   Escape - Emergency stop');
        });
    }

    public stop() {
        this.telloService.disconnect();
        this.server.close();
    }
}

// Handle graceful shutdown
process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down Tello Control Server...');
    process.exit(0);
});

process.on('SIGTERM', () => {
    console.log('\n🛑 Shutting down Tello Control Server...');
    process.exit(0);
});

export default TelloWebServer;