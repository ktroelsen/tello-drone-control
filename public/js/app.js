class TelloControlPanel {
    constructor() {
        this.socket = io();
        this.connected = false;
        this.videoCanvas = document.getElementById('videoCanvas');
        this.videoContext = this.videoCanvas.getContext('2d');
        this.isRecording = false;
        this.showFPS = true;
        this.lastFPSUpdate = null;
        this.frameCount = 0;

        this.initializeEventListeners();
        this.initializeSocketEvents();
    }

    initializeEventListeners() {
        // Connection
        document.getElementById('connectBtn').addEventListener('click', () => {
            if (this.connected) {
                this.disconnect();
            } else {
                this.connect();
            }
        });

        // Flight controls
        document.getElementById('takeoffBtn').addEventListener('click', () => {
            this.sendCommand('takeoff');
        });

        document.getElementById('landBtn').addEventListener('click', () => {
            this.sendCommand('land');
        });

        document.getElementById('emergencyBtn').addEventListener('click', () => {
            this.sendCommand('emergency');
        });

        // Movement controls
        document.getElementById('forwardBtn').addEventListener('click', () => {
            this.sendCommand('move', { direction: 'forward', distance: 50 });
        });

        document.getElementById('backBtn').addEventListener('click', () => {
            this.sendCommand('move', { direction: 'back', distance: 50 });
        });

        document.getElementById('leftBtn').addEventListener('click', () => {
            this.sendCommand('move', { direction: 'left', distance: 50 });
        });

        document.getElementById('rightBtn').addEventListener('click', () => {
            this.sendCommand('move', { direction: 'right', distance: 50 });
        });

        document.getElementById('upBtn').addEventListener('click', () => {
            this.sendCommand('move', { direction: 'up', distance: 50 });
        });

        document.getElementById('downBtn').addEventListener('click', () => {
            this.sendCommand('move', { direction: 'down', distance: 50 });
        });

        // Rotation controls
        document.getElementById('rotateCwBtn').addEventListener('click', () => {
            this.sendCommand('rotate', { direction: 'cw', degrees: 90 });
        });

        document.getElementById('rotateCcwBtn').addEventListener('click', () => {
            this.sendCommand('rotate', { direction: 'ccw', degrees: 90 });
        });

        // Flip controls
        document.getElementById('flipForwardBtn').addEventListener('click', () => {
            this.sendCommand('flip', { direction: 'forward' });
        });

        document.getElementById('flipBackBtn').addEventListener('click', () => {
            this.sendCommand('flip', { direction: 'back' });
        });

        document.getElementById('flipLeftBtn').addEventListener('click', () => {
            this.sendCommand('flip', { direction: 'left' });
        });

        document.getElementById('flipRightBtn').addEventListener('click', () => {
            this.sendCommand('flip', { direction: 'right' });
        });

        // Speed control
        const speedSlider = document.getElementById('speedSlider');
        const speedValue = document.getElementById('speedValue');
        
        speedSlider.addEventListener('input', (e) => {
            const speed = e.target.value;
            speedValue.textContent = speed;
            this.sendCommand('setSpeed', { speed: parseInt(speed) });
        });

        // Video controls
        document.getElementById('startVideoBtn').addEventListener('click', () => {
            this.sendCommand('startVideo');
        });

        document.getElementById('stopVideoBtn').addEventListener('click', () => {
            this.sendCommand('stopVideo');
        });

        // Video capture controls
        document.getElementById('screenshotBtn').addEventListener('click', () => {
            this.takeScreenshot();
        });

        document.getElementById('recordBtn').addEventListener('click', () => {
            this.toggleRecording();
        });

        // Video quality control
        const qualitySlider = document.getElementById('qualitySlider');
        const qualityValue = document.getElementById('qualityValue');

        qualitySlider.addEventListener('input', (e) => {
            const quality = e.target.value;
            qualityValue.textContent = quality;
        });

        qualitySlider.addEventListener('change', (e) => {
            const quality = parseInt(e.target.value);
            this.setVideoQuality(quality);
        });

        // Keyboard controls
        document.addEventListener('keydown', (e) => {
            if (!this.connected) return;
            
            switch(e.key.toLowerCase()) {
                case 'w':
                    this.sendCommand('move', { direction: 'forward', distance: 30 });
                    break;
                case 's':
                    this.sendCommand('move', { direction: 'back', distance: 30 });
                    break;
                case 'a':
                    this.sendCommand('move', { direction: 'left', distance: 30 });
                    break;
                case 'd':
                    this.sendCommand('move', { direction: 'right', distance: 30 });
                    break;
                case 'q':
                    this.sendCommand('rotate', { direction: 'ccw', degrees: 45 });
                    break;
                case 'e':
                    this.sendCommand('rotate', { direction: 'cw', degrees: 45 });
                    break;
                case ' ':
                    e.preventDefault();
                    if (e.ctrlKey) {
                        this.sendCommand('land');
                    } else {
                        this.sendCommand('takeoff');
                    }
                    break;
                case 'escape':
                    this.sendCommand('emergency');
                    break;
            }
        });
    }

    initializeSocketEvents() {
        this.socket.on('connected', () => {
            this.setConnectionStatus(true);
        });

        this.socket.on('disconnected', () => {
            this.setConnectionStatus(false);
        });

        this.socket.on('telemetry', (data) => {
            this.updateTelemetry(data);
        });

        this.socket.on('videoFrame', (frameData) => {
            this.displayVideoFrame(frameData);
        });

        this.socket.on('commandResponse', (response) => {
            console.log('Command response:', response);
        });

        this.socket.on('error', (error) => {
            console.error('Drone error:', error);
            this.showNotification('Error: ' + error, 'error');
        });

        // Screenshot events
        this.socket.on('screenshot_saved', (data) => {
            console.log('Screenshot saved:', data);
            this.showNotification('Screenshot saved!', 'success');
        });

        // Recording events
        this.socket.on('recording_started', (data) => {
            console.log('Recording started:', data);
            this.isRecording = true;
            this.updateRecordingUI();
            this.showNotification('Recording started', 'success');
        });

        this.socket.on('recording_stopped', (data) => {
            console.log('Recording stopped:', data);
            this.isRecording = false;
            this.updateRecordingUI();
            this.showNotification(`Recording saved: ${data.frames} frames`, 'success');
        });

        // Video stats events
        this.socket.on('video_stats', (stats) => {
            console.log('Video stats:', stats);
        });
    }

    updateRecordingUI() {
        const recordBtn = document.getElementById('recordBtn');
        if (recordBtn) {
            if (this.isRecording) {
                recordBtn.textContent = 'Stop Recording';
                recordBtn.classList.remove('btn-success');
                recordBtn.classList.add('btn-danger');
            } else {
                recordBtn.textContent = 'Start Recording';
                recordBtn.classList.remove('btn-danger');
                recordBtn.classList.add('btn-success');
            }
        }
    }

    takeScreenshot() {
        this.socket.emit('take_screenshot', {});
    }

    toggleRecording() {
        if (this.isRecording) {
            this.socket.emit('stop_recording');
        } else {
            this.socket.emit('start_recording', {});
        }
    }

    setVideoQuality(quality) {
        this.socket.emit('set_video_quality', { quality: quality });
    }

    toggleFPS() {
        this.showFPS = !this.showFPS;
        if (!this.showFPS) {
            // Clear FPS display
            this.lastFPSUpdate = null;
            this.frameCount = 0;
        }
    }

    connect() {
        this.socket.emit('connect_drone');
        document.getElementById('connectBtn').disabled = true;
        document.getElementById('connectBtn').textContent = 'Connecting...';
    }

    disconnect() {
        this.socket.emit('disconnect_drone');
        this.setConnectionStatus(false);
    }

    sendCommand(command, params = {}) {
        if (!this.connected && command !== 'emergency') {
            this.showNotification('Not connected to drone!', 'warning');
            return;
        }
        
        this.socket.emit('drone_command', { command, params });
    }

    setConnectionStatus(connected) {
        this.connected = connected;
        const statusIndicator = document.getElementById('statusIndicator');
        const connectionStatus = document.getElementById('connectionStatus');
        const connectBtn = document.getElementById('connectBtn');
        
        if (connected) {
            statusIndicator.classList.add('connected');
            connectionStatus.textContent = 'Connected';
            connectBtn.textContent = 'Disconnect';
            connectBtn.className = 'btn-danger';
            this.enableControls(true);
        } else {
            statusIndicator.classList.remove('connected');
            connectionStatus.textContent = 'Disconnected';
            connectBtn.textContent = 'Connect';
            connectBtn.className = 'btn-primary';
            this.enableControls(false);
        }
        
        connectBtn.disabled = false;
    }

    enableControls(enabled) {
        const controlButtons = [
            'takeoffBtn', 'landBtn', 'forwardBtn', 'backBtn', 'leftBtn', 'rightBtn',
            'upBtn', 'downBtn', 'rotateCwBtn', 'rotateCcwBtn', 'flipForwardBtn',
            'flipBackBtn', 'flipLeftBtn', 'flipRightBtn', 'startVideoBtn', 'stopVideoBtn',
            'screenshotBtn', 'recordBtn'
        ];

        controlButtons.forEach(id => {
            document.getElementById(id).disabled = !enabled;
        });

        document.getElementById('speedSlider').disabled = !enabled;
        document.getElementById('qualitySlider').disabled = !enabled;
    }

    updateTelemetry(data) {
        if (data.battery !== undefined) {
            document.getElementById('battery').textContent = data.battery + '%';
        }
        
        if (data.altitude !== undefined) {
            document.getElementById('altitude').textContent = data.altitude + 'cm';
        }
        
        if (data.temperature) {
            const temp = Math.round((data.temperature.low + data.temperature.high) / 2);
            document.getElementById('temperature').textContent = temp + '°C';
        }
        
        if (data.wifi !== undefined) {
            document.getElementById('wifi').textContent = data.wifi + '%';
        }
    }

    displayVideoFrame(frameData) {
        // Hide placeholder and show canvas
        const placeholder = document.getElementById('videoPlaceholder');
        const canvas = document.getElementById('videoCanvas');

        if (placeholder.style.display !== 'none') {
            placeholder.style.display = 'none';
            canvas.style.display = 'block';
        }

        // Decode base64 JPEG and draw to canvas
        const img = new Image();
        img.onload = () => {
            // Draw image to canvas
            this.videoContext.drawImage(img, 0, 0, canvas.width, canvas.height);

            // Update FPS counter if enabled
            if (this.showFPS) {
                this.updateFPS();
            }
        };

        // Set image source to base64 JPEG data
        img.src = 'data:image/jpeg;base64,' + frameData.data;
    }

    updateFPS() {
        const now = Date.now();
        if (this.lastFPSUpdate) {
            const elapsed = now - this.lastFPSUpdate;
            this.frameCount++;

            if (elapsed >= 1000) { // Update every second
                const fps = Math.round((this.frameCount / elapsed) * 1000);

                // Draw FPS counter on canvas
                const ctx = this.videoContext;
                ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
                ctx.fillRect(10, 10, 100, 30);
                ctx.fillStyle = '#0f0';
                ctx.font = '18px monospace';
                ctx.textAlign = 'left';
                ctx.fillText(`FPS: ${fps}`, 20, 32);

                this.frameCount = 0;
                this.lastFPSUpdate = now;
            }
        } else {
            this.lastFPSUpdate = now;
            this.frameCount = 0;
        }
    }

    showNotification(message, type = 'info') {
        // Simple notification system
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 5px;
            color: white;
            font-weight: 600;
            z-index: 1000;
            animation: slideIn 0.3s ease;
        `;
        
        switch(type) {
            case 'error':
                notification.style.background = '#ff4757';
                break;
            case 'warning':
                notification.style.background = '#ffa726';
                break;
            case 'success':
                notification.style.background = '#2ed573';
                break;
            default:
                notification.style.background = '#667eea';
        }
        
        notification.textContent = message;
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }
}

// Initialize the control panel when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new TelloControlPanel();
});

// Add some CSS for animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
`;
document.head.appendChild(style);