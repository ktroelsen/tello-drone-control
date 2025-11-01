class TelloControlPanel {
    constructor() {
        this.socket = io();
        this.connected = false;
        this.videoCanvas = document.getElementById('videoCanvas');
        this.videoContext = this.videoCanvas.getContext('2d');
        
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
            'flipBackBtn', 'flipLeftBtn', 'flipRightBtn', 'startVideoBtn', 'stopVideoBtn'
        ];
        
        controlButtons.forEach(id => {
            document.getElementById(id).disabled = !enabled;
        });
        
        document.getElementById('speedSlider').disabled = !enabled;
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
        // For now, just show that video is being received
        // In a real implementation, you'd decode the H.264 stream
        const placeholder = document.getElementById('videoPlaceholder');
        const canvas = document.getElementById('videoCanvas');
        
        if (placeholder.style.display !== 'none') {
            placeholder.style.display = 'none';
            canvas.style.display = 'block';
        }
        
        // Draw a simple pattern to show video activity
        const ctx = this.videoContext;
        ctx.fillStyle = '#333';
        ctx.fillRect(0, 0, this.videoCanvas.width, this.videoCanvas.height);
        
        ctx.fillStyle = '#fff';
        ctx.font = '24px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Video Stream Active', this.videoCanvas.width / 2, this.videoCanvas.height / 2);
        ctx.fillText(`Frame received: ${new Date().toLocaleTimeString()}`, 
                    this.videoCanvas.width / 2, this.videoCanvas.height / 2 + 40);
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