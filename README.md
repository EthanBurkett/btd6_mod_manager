# BTD6 Mod Manager

A modern desktop application for browsing, installing, and managing Bloons TD 6 mods from Nexus Mods.

## Features

- 🔍 **Browse & Search** - Discover trending mods with search, filtering, and sorting
- 📥 **One-Click Install** - Automatic mod installation with progress tracking
- 📦 **Mod Management** - View installed mods and easily uninstall them
- 🎮 **Launch Game** - Start BTD6 directly from the app with window management
- ⚙️ **Smart Configuration** - Set your BTD6 directory and Nexus API key
- 🔒 **Premium Support** - Automated downloads for Nexus Mods premium members
- 🎨 **Modern UI** - Clean, responsive interface with gradient themes

## Requirements

- Windows OS
- Bloons TD 6 installed
- [Nexus Mods API Key](https://www.nexusmods.com/users/myaccount?tab=api) (premium account required for automated downloads)

## Installation

1. Download the latest release from the [Releases](https://github.com/ethanburkett/btd6_mod_manager/releases) page
2. Launch the application
3. Configure your BTD6 directory in Settings
4. Add your Nexus Mods API key in Settings

## Usage

### First Time Setup

1. Click the **Settings** icon in the sidebar
2. Set your **Bloons TD 6 Directory** (the root game folder, mods will be installed to `BTD6/Mods`)
3. Add your **Nexus API Key** for automated downloads

### Installing Mods

1. Browse or search for mods on the main page
2. Click on a mod to view details
3. Select the version you want to install
4. Click **Install** and watch the progress
5. Mods are automatically extracted to your `BTD6/Mods` folder

### Launching the Game

- Click the **Launch Game** button in the sidebar
- The app minimizes to tray while the game is running
- Restores automatically when you close the game

### Managing Installed Mods

- Click **Installed Mods** in the sidebar to view all installed mods
- Use the **Uninstall** button to remove mods (with option to delete DLL files)

## Development

### Prerequisites

- [Go](https://golang.org/dl/) 1.21+
- [Node.js](https://nodejs.org/) 18+
- [Wails CLI](https://wails.io/docs/gettingstarted/installation)

### Setup

```bash
# Clone the repository
git clone <repository-url>
cd btd6_mod_manager

# Install frontend dependencies
cd frontend
npm install
cd ..

# Run in development mode
wails dev
```

### Building

```bash
# Build for production
wails build

# Build with UPX compression
wails build -upx
```

### Project Structure

```
btd6_mod_manager/
├── app.go              # Main application setup
├── nexus_api.go        # Nexus Mods API integration
├── graphql.go          # GraphQL query utilities
├── mod_operations.go   # Mod download/install/uninstall
├── settings.go         # Settings and game launcher
├── database.go         # SQLite database operations
├── apis.go             # API type definitions
├── frontend/           # React + TypeScript UI
│   ├── src/
│   │   ├── App.tsx
│   │   ├── ModDetail.tsx
│   │   ├── InstallModal.tsx
│   │   ├── Settings.tsx
│   │   └── InstalledMods.tsx
│   └── ...
└── build/              # Build configuration
```

## Tech Stack

**Backend:**

- [Go](https://golang.org/) - Backend logic
- [Wails v2](https://wails.io/) - Desktop framework
- [SQLite](https://www.sqlite.org/) - Local database
- [Resty](https://github.com/go-resty/resty) - HTTP client

**Frontend:**

- [React](https://react.dev/) - UI framework
- [TypeScript](https://www.typescriptlang.org/) - Type safety
- [Vite](https://vitejs.dev/) - Build tool

## API Integration

This app uses the [Nexus Mods API](https://app.swaggerhub.com/apis-docs/NexusMods/nexus-mods_public_api_params_in_form_data/1.0) with both GraphQL and REST endpoints:

- **GraphQL** - Browse/search mods, fetch mod files
- **REST** - Download links, mod details

### Premium vs Free Accounts

- **Free accounts** - Can browse mods but need to download manually from the website
- **Premium accounts** - Full automated download support via API

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

[Your License Here]

## Acknowledgments

- [Nexus Mods](https://www.nexusmods.com/) for providing the API
- [Wails](https://wails.io/) for the excellent desktop framework
- The BTD6 modding community

## Disclaimer

This is an unofficial tool and is not affiliated with Ninja Kiwi or Nexus Mods. Use at your own risk.
