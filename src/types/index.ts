export interface DroneCommand {
    command: string;
    parameters?: string[];
}

export interface ButtonProps {
    label: string;
    onClick: () => void;
}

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

export interface VideoFrameData {
    data: Buffer;
    timestamp: number;
}