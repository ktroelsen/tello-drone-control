import dgram from 'dgram';
import { EventEmitter } from 'events';

export interface TelloState {
    battery: number;
    speed: { x: number; y: number; z: number };
    temperature: { low: number; high: number };
    altitude: number;
    barometer: number;
    attitude: { pitch: number; roll: number; yaw: number };
    acceleration: { x: number; y: number; z: number };
    wifi: number;
}

class TelloService extends EventEmitter {
    private commandSocket: dgram.Socket;
    private stateSocket: dgram.Socket;
    private videoSocket: dgram.Socket;
    private connected: boolean = false;
    private droneIP: string = '192.168.10.1';
    private commandPort: number = 8889;
    private statePort: number = 8890;
    private videoPort: number = 11111;
    private currentState: TelloState | null = null;

    constructor() {
        super();
        this.commandSocket = dgram.createSocket('udp4');
        this.stateSocket = dgram.createSocket('udp4');
        this.videoSocket = dgram.createSocket('udp4');
        
        this.setupEventHandlers();
    }

    private setupEventHandlers() {
        // Command socket events
        this.commandSocket.on('message', (msg, rinfo) => {
            const response = msg.toString().trim();
            console.log(`Command response: ${response}`);
            this.emit('commandResponse', response);
        });

        // State socket events
        this.stateSocket.on('message', (msg, rinfo) => {
            const stateString = msg.toString().trim();
            const state = this.parseStateString(stateString);
            this.currentState = state;
            this.emit('stateUpdate', state);
        });

        // Video socket events
        this.videoSocket.on('message', (msg, rinfo) => {
            // Emit raw video data for processing
            this.emit('videoFrame', msg);
        });

        // Error handling
        [this.commandSocket, this.stateSocket, this.videoSocket].forEach(socket => {
            socket.on('error', (err) => {
                console.error('Socket error:', err);
                this.emit('error', err);
            });
        });
    }

    private parseStateString(stateString: string): TelloState {
        const parts = stateString.split(';');
        const state: any = {};
        
        parts.forEach(part => {
            const [key, value] = part.split(':');
            if (key && value) {
                switch (key) {
                    case 'bat':
                        state.battery = parseInt(value);
                        break;
                    case 'templ':
                        state.temperature = { ...state.temperature, low: parseInt(value) };
                        break;
                    case 'temph':
                        state.temperature = { ...state.temperature, high: parseInt(value) };
                        break;
                    case 'tof':
                        state.altitude = parseInt(value);
                        break;
                    case 'baro':
                        state.barometer = parseFloat(value);
                        break;
                    case 'pitch':
                        state.attitude = { ...state.attitude, pitch: parseInt(value) };
                        break;
                    case 'roll':
                        state.attitude = { ...state.attitude, roll: parseInt(value) };
                        break;
                    case 'yaw':
                        state.attitude = { ...state.attitude, yaw: parseInt(value) };
                        break;
                    case 'vgx':
                        state.speed = { ...state.speed, x: parseInt(value) };
                        break;
                    case 'vgy':
                        state.speed = { ...state.speed, y: parseInt(value) };
                        break;
                    case 'vgz':
                        state.speed = { ...state.speed, z: parseInt(value) };
                        break;
                    case 'agx':
                        state.acceleration = { ...state.acceleration, x: parseFloat(value) };
                        break;
                    case 'agy':
                        state.acceleration = { ...state.acceleration, y: parseFloat(value) };
                        break;
                    case 'agz':
                        state.acceleration = { ...state.acceleration, z: parseFloat(value) };
                        break;
                }
            }
        });

        return state as TelloState;
    }

    async connect(): Promise<boolean> {
        try {
            // Bind sockets
            this.stateSocket.bind(this.statePort);
            this.videoSocket.bind(this.videoPort);
            
            // Send initial command to establish connection
            await this.sendCommand('command');
            
            // Wait for response
            const response = await this.waitForResponse(3000);
            if (response === 'ok') {
                this.connected = true;
                console.log('Successfully connected to Tello drone');
                
                // Start streaming telemetry data
                await this.sendCommand('streamon');
                
                return true;
            }
            
            return false;
        } catch (error) {
            console.error('Failed to connect to Tello drone:', error);
            return false;
        }
    }

    private waitForResponse(timeout: number = 5000): Promise<string> {
        return new Promise((resolve, reject) => {
            const timer = setTimeout(() => {
                reject(new Error('Command timeout'));
            }, timeout);

            this.once('commandResponse', (response) => {
                clearTimeout(timer);
                resolve(response);
            });
        });
    }

    public async sendCommand(command: string): Promise<string> {
        return new Promise((resolve, reject) => {
            this.commandSocket.send(command, this.commandPort, this.droneIP, (error) => {
                if (error) {
                    reject(error);
                } else {
                    console.log(`Sent command: ${command}`);
                    resolve('sent');
                }
            });
        });
    }

    // Flight Commands
    async takeOff(): Promise<void> {
        if (!this.connected) throw new Error('Not connected to drone');
        await this.sendCommand('takeoff');
    }

    async land(): Promise<void> {
        if (!this.connected) throw new Error('Not connected to drone');
        await this.sendCommand('land');
    }

    async emergency(): Promise<void> {
        await this.sendCommand('emergency');
    }

    // Movement commands
    async moveUp(distance: number): Promise<void> {
        await this.sendCommand(`up ${Math.max(20, Math.min(500, distance))}`);
    }

    async moveDown(distance: number): Promise<void> {
        await this.sendCommand(`down ${Math.max(20, Math.min(500, distance))}`);
    }

    async moveLeft(distance: number): Promise<void> {
        await this.sendCommand(`left ${Math.max(20, Math.min(500, distance))}`);
    }

    async moveRight(distance: number): Promise<void> {
        await this.sendCommand(`right ${Math.max(20, Math.min(500, distance))}`);
    }

    async moveForward(distance: number): Promise<void> {
        await this.sendCommand(`forward ${Math.max(20, Math.min(500, distance))}`);
    }

    async moveBack(distance: number): Promise<void> {
        await this.sendCommand(`back ${Math.max(20, Math.min(500, distance))}`);
    }

    // Rotation commands
    async rotateClockwise(degrees: number): Promise<void> {
        await this.sendCommand(`cw ${Math.max(1, Math.min(360, degrees))}`);
    }

    async rotateCounterClockwise(degrees: number): Promise<void> {
        await this.sendCommand(`ccw ${Math.max(1, Math.min(360, degrees))}`);
    }

    // Flip commands
    async flipLeft(): Promise<void> {
        await this.sendCommand('flip l');
    }

    async flipRight(): Promise<void> {
        await this.sendCommand('flip r');
    }

    async flipForward(): Promise<void> {
        await this.sendCommand('flip f');
    }

    async flipBack(): Promise<void> {
        await this.sendCommand('flip b');
    }

    // Speed control
    async setSpeed(speed: number): Promise<void> {
        await this.sendCommand(`speed ${Math.max(10, Math.min(100, speed))}`);
    }

    // Video streaming
    async startVideoStream(): Promise<void> {
        await this.sendCommand('streamon');
    }

    async stopVideoStream(): Promise<void> {
        await this.sendCommand('streamoff');
    }

    // State getters
    getCurrentState(): TelloState | null {
        return this.currentState;
    }

    isConnected(): boolean {
        return this.connected;
    }

    // Cleanup
    disconnect(): void {
        this.commandSocket.close();
        this.stateSocket.close();
        this.videoSocket.close();
        this.connected = false;
    }
}

export default TelloService;