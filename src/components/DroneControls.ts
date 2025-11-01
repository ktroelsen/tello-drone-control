import TelloService from '../services/telloService';

export class DroneControls {
    private telloService: TelloService;

    constructor(telloService: TelloService) {
        this.telloService = telloService;
    }

    public async takeOff(): Promise<void> {
        await this.telloService.takeOff();
    }

    public async moveLateral(direction: 'left' | 'right', distance: number): Promise<void> {
        if (direction === 'left') {
            await this.telloService.moveLeft(distance);
        } else {
            await this.telloService.moveRight(distance);
        }
    }
}