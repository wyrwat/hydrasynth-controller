# 🎹 Hydrasynth MIDI Controller

A modern, browser-based MIDI controller for the ASM Hydrasynth synthesizer. Control your Hydrasynth directly from your browser using the Web MIDI API - no installation required!

**Live Demo:** [https://wyrwat.github.io/hydrasynth-controller/](https://wyrwat.github.io/hydrasynth-controller/)

![Hydrasynth Controller](https://img.shields.io/badge/MIDI-Web%20MIDI%20API-blue)
![Platform](https://img.shields.io/badge/platform-Web-green)
![License](https://img.shields.io/badge/license-MIT-orange)

## ✨ Features

- **Real-time MIDI Control** - Direct communication with Hydrasynth via Web MIDI API
- **Automatic Macro Detection** - Automatically detects and displays macro assignments
- **Responsive Design** - Works on desktop, tablet, and mobile (Android)
- **Multi-tab Interface** - Organized controls for Macros, Filters, Envelopes, LFOs, and Mixer
- **CC Monitor** - Real-time visualization of all MIDI CC messages
- **Patch Management** - Navigate through banks and programs with ease
- **Zero Installation** - Runs directly in your browser
- **Offline Capable** - Works without internet after first load
- **Dark Theme** - Elektron-inspired minimalist black & white UI

## 🚀 Quick Start

### Option 1: Use Online (Recommended)
Just open the live demo link - no setup required!

**[https://wyrwat.github.io/hydrasynth-controller/](https://wyrwat.github.io/hydrasynth-controller/)**

### Option 2: Run Locally

#### Method A: Using Python (if installed)
```bash
cd hydrasynth-controller
python3 -m http.server 8000
# Open http://localhost:8000
```

#### Method B: Using Node.js (if installed)
```bash
cd hydrasynth-controller
npx http-server -p 8000
# Open http://localhost:8000
```

#### Method C: Using PHP (if installed)
```bash
cd hydrasynth-controller
php -S localhost:8000
# Open http://localhost:8000
```

#### Method D: Using VS Code
1. Install "Live Server" extension
2. Right-click `index.html`
3. Select "Open with Live Server"

#### Method E: Direct File Access (Limited)
Simply open `index.html` in Chrome - though some features may not work due to CORS restrictions.

## 🔌 Supported Platforms

### ✅ Fully Supported
- **Windows** - Chrome, Edge, Opera
- **macOS** - Chrome, Edge, Opera
- **Linux** - Chrome, Opera
- **Android** (6.0+) - Chrome (requires USB OTG adapter)

### ⚠️ Not Supported
- **iOS/iPadOS** - Safari doesn't support Web MIDI API
- **Firefox** - Requires manual flag configuration

## 🎛️ Usage

### Connection
1. Connect your Hydrasynth to your computer via USB
2. Open the controller in Chrome/Edge/Opera
3. Click "Connect MIDI" button
4. Grant MIDI permissions when prompted
5. The controller will automatically detect your Hydrasynth

### Controlling Parameters
- **Desktop**: Use sliders or click values to edit
- **Mobile**: Tap values to edit directly (sliders hidden for better UX)
- **Macro Detection**: Assign parameters to macros on Hydrasynth, and the controller will automatically detect and display them

### Patch Navigation
- Use arrow buttons to navigate patches and banks
- Click bank/program numbers to enter values directly
- Changes are reflected in real-time

### Tabs
- **Macros** - 8 macro controllers with auto-detection
- **Filters** - Filter parameters and modulation
- **Envelopes** - ENV1 and ENV2 ADSR controls
- **LFOs** - LFO rate and amount controls
- **Mixer** - Oscillator volumes and panning
- **CC Monitor** - Real-time CC message viewer
- **Settings** (Mobile only) - Connection and patch management
- **Support** - Buy me a coffee ☕

## 🛠️ Development

### Project Structure
```
hydrasynth-controller/
├── index.html          # Main HTML structure
├── style.css           # Minimalist Elektron-inspired styling
├── app.js              # MIDI logic and UI interactions
└── README.md           # Documentation
```

### MIDI Implementation
- **Control Change (CC)** messages for parameter control
- **Program Change** for patch selection
- **Bank Select (CC 0)** for bank navigation
- **SysEx support** for future patch name retrieval

### Making Changes
```bash
# Make your changes
git add .
git commit -m "Your changes"
git push

# GitHub Pages will automatically update in 1-2 minutes
```

## 📱 Mobile-Specific Features

On mobile devices (≤768px width):
- Header and MIDI log hidden to maximize control space
- Parameters displayed in multi-column grid
- Values shown as tappable boxes (no sliders)
- Dedicated Settings tab for connection and patches
- Optimized for portrait and landscape orientation

## 🎨 Design Philosophy

Inspired by Elektron hardware interfaces:
- **Monochrome** - Black background, white accents
- **Grid-based** - Precise alignment and spacing
- **Typography** - Monospace fonts, uppercase text
- **Minimal** - No unnecessary decorations
- **Functional** - Every pixel serves a purpose

## 🤝 Contributing

Contributions are welcome! Feel free to:
- Report bugs
- Suggest features
- Submit pull requests
- Improve documentation

## 📄 License

MIT License - feel free to use, modify, and distribute.

## 💝 Support

If you find this project useful, consider:
- ⭐ Starring the repository
- ☕ [Buying me a coffee](https://www.buymeacoffee.com/yourname)
- 💝 [Supporting on Ko-fi](https://ko-fi.com/yourname)
- 🐛 Reporting bugs and suggesting features

## 🙏 Credits

Created with ❤️ for the Hydrasynth community.

Built with:
- Web MIDI API
- Vanilla JavaScript (no frameworks!)
- Modern CSS Grid & Flexbox

---

**Note:** This is an unofficial, community-created tool and is not affiliated with or endorsed by Ashun Sound Machines (ASM).
