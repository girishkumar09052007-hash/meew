# Desktop App Blocker

Desktop application blocker with angry cat overlay and 4-step disable challenge system.

## Overview

Desktop App Blocker is an Electron-based desktop application for Windows that monitors running processes and blocks distracting desktop applications (WhatsApp, Telegram, games, etc.) by terminating them and displaying an angry cat overlay. It extends the Social Detox browser extension concept to the desktop environment.

## Features

- **Continuous Process Monitoring**: Detects blocked applications within 1 second of launch
- **Immediate Termination**: Kills blocked processes reliably using Windows APIs
- **Angry Cat Overlay**: Full-screen overlay with animated cat character
- **4-Step Disable Challenge**: Reason, Math, Breathing, and OTP steps to disable blocking
- **System Tray Integration**: Runs quietly in the background
- **Customizable Blocklist**: Add/remove applications with wildcard support
- **Auto-start on Windows**: Optional startup with Windows
- **Cooldown Periods**: Configurable time periods after disabling blocking

## Development

### Prerequisites

- Node.js 18+ and npm
- Windows 10 or Windows 11

### Installation

```bash
npm install
```

### Development Mode

```bash
npm run dev
```

### Build

```bash
npm run build
npm start
```

### Package

```bash
npm run package
npm run make
```

## Project Structure

```
desktop-app-blocker/
├── src/
│   ├── main/              # Main process (Node.js)
│   ├── renderer/          # Renderer processes (UI)
│   ├── preload/           # Preload scripts
│   └── types.ts           # Shared type definitions
├── assets/                # Icons and resources
├── scripts/               # Build scripts
└── dist/                  # Build output
```

## License

MIT
