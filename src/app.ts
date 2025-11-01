import TelloWebServer from './server.js';

console.log('🚁 Starting Tello Drone Control Application...');

const server = new TelloWebServer();
server.start();