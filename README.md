# 🚁 Tello Drone Control Application

A comprehensive web-based control interface for DJI Tello drones with real-time video streaming, telemetry monitoring, and intuitive flight controls.

![Tello Drone Control](https://img.shields.io/badge/Status-Ready%20to%20Fly-brightgreen)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-43853D?logo=node.js&logoColor=white)
![Socket.IO](https://img.shields.io/badge/Socket.IO-black?logo=socket.io&badgeColor=010101)

## ✨ Features

### 🎮 **Complete Flight Control**
- ✈️ **Take Off / Land / Emergency Stop**
- 🎯 **6-Direction Movement**: Forward, Back, Left, Right, Up, Down
- 🔄 **Precision Rotation**: Clockwise and Counter-clockwise
- 🤸 **Acrobatic Flips**: Forward, Back, Left, Right flips
- ⚡ **Variable Speed Control**: Adjustable from 10-100%

### 🖥️ **Professional Web Interface**
- 📱 **Responsive Design**: Works on desktop, tablet, and mobile
- 🎨 **Modern UI**: Beautiful gradient design with glassmorphism effects
- 📊 **Real-time Telemetry**: Live battery, altitude, temperature, and WiFi signal
- 🎥 **Video Stream Display**: Ready for H.264 video decoding
- 🔌 **Connection Status**: Visual indicators for drone connectivity

### ⌨️ **Multiple Control Methods**
- 🖱️ **Point & Click**: Intuitive button-based controls
- ⌨️ **Keyboard Shortcuts**: WASD movement, QE rotation, Space for takeoff
- 📱 **Touch-Friendly**: Optimized for mobile devices

### 🔧 **Technical Features**
- 🌐 **WebSocket Communication**: Real-time bidirectional communication
- 📡 **UDP Protocol Support**: Direct drone communication on ports 8889, 8890, 11111
- ⚠️ **Error Handling**: Comprehensive error reporting and recovery
- 🔒 **Safety Features**: Emergency stop always available, command validation

## 📋 Communication Protocol

The application communicates with the Tello drone using the official SDK protocol:

| Port | Protocol | Purpose |
|------|----------|---------|
| **8889** | UDP | Flight commands and control |
| **8890** | UDP | Drone state and telemetry data |
| **11111** | UDP | Video stream reception |

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- DJI Tello drone
- Computer with WiFi capability

### Installation

1. **Clone and Install**
```bash
git clone <repository-url>
cd tello-drone-control
npm install
```

2. **Build the Application**
```bash
npm run build
```

3. **Start the Server**
```bash
npm start
```

4. **Open Your Browser**
Navigate to: `http://localhost:3000`

### 🔗 Connecting to Your Tello Drone

1. **Power on your Tello drone**
2. **Connect to Tello WiFi**:
   - Look for WiFi network: `TELLO-XXXXXX`
   - Connect using password (usually printed on drone)
3. **Open the web application** at `http://localhost:3000`
4. **Click "Connect"** button in the interface
5. **Wait for connection confirmation** (green status indicator)
6. **Start flying!** 🎉

## 🎮 Controls Reference

### 🖱️ **Mouse Controls**
- **Take Off**: Click "Take Off" button
- **Land**: Click "Land" button  
- **Emergency**: Click "Emergency" button (always available)
- **Movement**: Use directional buttons (Forward, Back, Left, Right, Up, Down)
- **Rotation**: Use "Rotate Left/Right" buttons
- **Flips**: Use flip direction buttons
- **Speed**: Adjust slider for flight speed

### ⌨️ **Keyboard Shortcuts**
| Key | Action |
|-----|--------|
| `W` | Move Forward |
| `S` | Move Back |
| `A` | Move Left |
| `D` | Move Right |
| `Q` | Rotate Left (Counter-clockwise) |
| `E` | Rotate Right (Clockwise) |
| `Space` | Take Off |
| `Ctrl + Space` | Land |
| `Escape` | Emergency Stop |

## 📊 Telemetry Data

The application displays real-time drone information:
- 🔋 **Battery Level**: Percentage remaining
- 📏 **Altitude**: Height above ground in centimeters
- 🌡️ **Temperature**: Internal drone temperature
- 📶 **WiFi Signal**: Connection strength percentage

## 🏗️ Project Structure

```
tello-drone-control/
├── src/
│   ├── app.ts                 # Application entry point
│   ├── server.ts              # Web server and Socket.IO setup
│   ├── components/
│   │   ├── Button.ts          # UI button component
│   │   └── DroneControls.ts   # Flight control logic
│   ├── services/
│   │   └── telloService.ts    # UDP communication with drone
│   └── types/
│       └── index.ts           # TypeScript type definitions
├── public/
│   ├── index.html             # Web interface
│   └── js/
│       └── app.js             # Client-side JavaScript
├── dist/                      # Compiled JavaScript output
├── package.json               # Dependencies and scripts
├── tsconfig.json              # TypeScript configuration
└── README.md                  # This file
```

## ⚠️ **Safety Guidelines**

**IMPORTANT**: Always follow drone safety regulations and fly responsibly!

- 🏠 **Indoor Flying**: Tello is designed for indoor use
- 👀 **Line of Sight**: Keep drone within visual range
- 🚫 **No-Fly Zones**: Respect local aviation laws and restricted areas
- 🔋 **Battery Monitor**: Land immediately when battery is low
- 🌬️ **Weather**: Avoid flying in windy conditions
- 👥 **People**: Keep safe distance from people and property

## 🔧 **Development**

### Scripts
```bash
npm run dev      # Start development server with hot reload
npm run build    # Build for production
npm start        # Start production server
npm run clean    # Clean build directory
```

### Architecture
- **Frontend**: HTML5, CSS3, Vanilla JavaScript with Socket.IO
- **Backend**: Node.js, TypeScript, Express, Socket.IO
- **Communication**: UDP sockets for drone protocol
- **Real-time**: WebSocket for browser-server communication

## 🐛 **Troubleshooting**

### Connection Issues
- ✅ Ensure Tello drone is powered on
- ✅ Connect computer to Tello WiFi network (`TELLO-XXXXXX`)
- ✅ Check that no firewall is blocking UDP ports 8889, 8890, 11111
- ✅ Restart drone if connection fails

### Performance Issues
- 📱 Close other applications using WiFi bandwidth
- 🔄 Refresh browser page if interface becomes unresponsive
- 🔌 Check USB power if using laptop (low power can affect WiFi)

### Video Stream Issues
- 🎥 Video streaming requires stable WiFi connection
- 📡 Stay within 10-15 meters of drone for best signal
- 💻 Modern browser required for optimal performance

## 🤝 **Contributing**

Contributions are welcome! Here's how you can help:

1. **Fork the repository**
2. **Create feature branch**: `git checkout -b feature/amazing-feature`
3. **Commit changes**: `git commit -m 'Add amazing feature'`
4. **Push to branch**: `git push origin feature/amazing-feature`
5. **Open Pull Request**

### Development Setup
```bash
git clone <your-fork>
cd tello-drone-control
npm install
npm run dev
```

## 🔮 **Future Enhancements**

### Planned Features
- 🎥 **H.264 Video Decoding**: Real-time camera feed display
- 🗺️ **Mission Planning**: Waypoint navigation and automated flight patterns
- 📹 **Recording**: Save video streams and flight logs
- 📱 **Mobile App**: Native iOS/Android applications
- 🤖 **AI Features**: Object tracking, autonomous flight modes
- 🎮 **Gamepad Support**: Xbox/PlayStation controller integration

### Advanced Features (Ideas)
- 🛰️ **Multiple Drone Control**: Swarm coordination
- 🎯 **Computer Vision**: Target recognition and tracking  
- 📊 **Flight Analytics**: Performance metrics and analysis
- 🌐 **Cloud Integration**: Remote piloting capabilities

## 📄 **License**

This project is licensed under the ISC License - see the [LICENSE](LICENSE) file for details.

## 🙏 **Acknowledgments**

- **DJI** for the Tello drone and SDK documentation
- **TelloPy Community** for protocol reverse engineering
- **Socket.IO** for real-time communication
- **Express.js** for web server framework

## 📞 **Support**

- 📚 **Documentation**: Check this README first
- 🐛 **Bug Reports**: Open an issue on GitHub  
- 💡 **Feature Requests**: Open an issue with feature tag
- 💬 **Community**: Join discussions in GitHub issues

---

**Happy Flying! 🚁✨**

*Remember: With great drone power comes great responsibility. Fly safe and have fun!*