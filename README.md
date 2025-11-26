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

#### Implemented CC Parameters

**Macro Controllers (Tab 1)**
| CC # | Parameter | Range |
|------|-----------|-------|
| 16 | Macro 1 | 0-127 |
| 17 | Macro 2 | 0-127 |
| 18 | Macro 3 | 0-127 |
| 19 | Macro 4 | 0-127 |
| 20 | Macro 5 | 0-127 |
| 21 | Macro 6 | 0-127 |
| 22 | Macro 7 | 0-127 |
| 23 | Macro 8 | 0-127 |

**Mixer & Oscillators (Tab 5)**
| CC # | Parameter | Range |
|------|-----------|-------|
| 8 | Noise Pan | 0-127 |
| 43 | RM12 Depth | 0-127 |
| 44 | OSC1 Vol | 0-127 |
| 45 | OSC1 Pan | 0-127 |
| 46 | OSC2 Pan | 0-127 |
| 47 | OSC2 Vol | 0-127 |
| 48 | OSC3 Vol | 0-127 |
| 49 | OSC3 Pan | 0-127 |

**Filters (Tab 2)**
| CC # | Parameter | Range |
|------|-----------|-------|
| 50 | Filter 1 Drive | 0-127 |
| 51 | Filter 1 Keytrack | 0-127 |
| 52 | Filter 1 LFO1 Amount | 0-127 |
| 53 | Filter 1 Velocity Envelope | 0-127 |
| 54 | Filter 1 ENV1 Amount | 0-127 |
| 55 | Filter 2 Cutoff | 0-127 |
| 56 | Filter 2 Resonance | 0-127 |
| 57 | Filter 2 Type | 0-127 |

**LFOs (Tab 4)**
| CC # | Parameter | Range |
|------|-----------|-------|
| 70 | LFO1 Gain | 0-127 |
| 72 | LFO1 Rate | 0-127 |
| 73 | LFO2 Rate | 0-127 |
| 74 | LFO2 Cutoff | 0-127 |
| 75 | LFO3 Gain | 0-127 |
| 76 | LFO3 Rate | 0-127 |
| 77 | LFO4 Gain | 0-127 |
| 78 | LFO4 Rate | 0-127 |

**Envelopes (Tab 3)**
| CC # | Parameter | Range |
|------|-----------|-------|
| 81 | ENV1 Attack | 0-127 |
| 82 | ENV1 Decay | 0-127 |
| 83 | ENV1 Sustain | 0-127 |
| 84 | ENV1 Release | 0-127 |
| 85 | ENV2 Attack | 0-127 |
| 86 | ENV2 Decay | 0-127 |
| 87 | ENV2 Sustain | 0-127 |
| 88 | ENV2 Release | 0-127 |

**Total: 40 CC parameters** across 5 tabs + CC Monitor for real-time viewing of all MIDI activity.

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
