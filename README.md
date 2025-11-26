# 🎹 Hydrasynth Desktop Controller

Web-based MIDI controller dla ASM Hydrasynth Desktop. Aplikacja pozwala na kontrolę parametrów syntezatora przez tablet lub telefon używając Web MIDI API.

![Hydrasynth Controller](https://img.shields.io/badge/MIDI-Controller-blue)
![Platform](https://img.shields.io/badge/Platform-Web-green)
![License](https://img.shields.io/badge/License-MIT-yellow)

## ✨ Funkcje

- **8 Macro Controllers** - pełna kontrola nad makrami (CC 16-23)
- **Filtry** - kontrola Drive, Keytrack, LFO, Envelopes dla obu filtrów
- **Envelopes** - ENV1 i ENV2 (Attack, Decay, Sustain, Release)
- **LFOs** - kontrola LFO1-4 (Gain, Rate, Cutoff)
- **Mixer** - kontrola poziomów i panoramy oscylatorów
- **Dwukierunkowa komunikacja MIDI** - odbieranie i wysyłanie CC
- **Real-time MIDI log** - podgląd aktywności MIDI
- **Responsywny design** - działa na telefonach, tabletach i komputerach

## 🚀 Jak używać

### Wymagania

1. **Przeglądarka z Web MIDI API:**
   - ✅ Google Chrome / Chromium
   - ✅ Microsoft Edge
   - ✅ Opera
   - ❌ Safari (brak wsparcia)
   - ❌ Firefox (brak wsparcia)

2. **Połączenie:**
   - Kabel USB pomiędzy Hydrasynth Desktop a komputerem/tabletem
   - Dla urządzeń mobilnych: adapter USB-C lub Lightning na USB-A

### Instrukcja krok po kroku

#### Opcja 1: Użyj bezpośrednio z plików

1. **Pobierz wszystkie pliki projektu:**
   - `index.html`
   - `app.js`
   - `style.css`

2. **Otwórz `index.html` w przeglądarce Chrome/Edge**

3. **Podłącz Hydrasynth:**
   - Podłącz Hydrasynth Desktop przez USB do komputera/tabletu
   - Upewnij się że Hydrasynth jest włączony

4. **Naciśnij "Connect MIDI":**
   - Aplikacja automatycznie znajdzie Hydrasynth
   - Status zmieni się na "Connected" (zielony)

5. **Gotowe!** Możesz teraz:
   - Poruszać suwakami aby wysłać MIDI CC do Hydrasynth
   - Obracać knobsami na Hydrasynth - wartości zaktualizują się w aplikacji

#### Opcja 2: Uruchom lokalny serwer (zalecane dla development)

```bash
# Z katalogu projektu uruchom prosty serwer HTTP

# Python 3:
python3 -m http.server 8000

# Python 2:
python -m SimpleHTTPServer 8000

# Node.js (jeśli masz zainstalowany http-server):
npx http-server -p 8000

# Następnie otwórz w przeglądarce:
# http://localhost:8000
```

#### Opcja 3: iPad/Tablet Android

1. **Skopiuj pliki na serwer** lub użyj GitHub Pages
2. **Otwórz URL w Chrome na tablecie**
3. **Podłącz Hydrasynth przez adapter USB**
4. **Kliknij "Connect MIDI"**

## 📱 Zakładki

### 1. Macro Controllers
Kontrola nad 8 makrami Hydrasynth (CC 16-23):
- Macro 1-8
- Wartości 0-127

### 2. Filters
Parametry filtrów:
- Filter 1: Drive, Keytrack, LFO1amt, Vel Env, ENV1amt
- Filter 2: Cutoff, Resonance, Type, Keytrack, LFO2amt

### 3. Envelopes
Kontrola obwiedni:
- ENV1: Attack, Decay, Sustain, Release (CC 81-84)
- ENV2: Attack, Decay, Sustain, Release (CC 85-88)

### 4. LFOs
Oscylatory niskoczęstotliwościowe:
- LFO1-4: Gain i Rate
- LFO2: Cutoff control

### 5. Mixer
Mikser i oscylatory:
- OSC1-3: Volume i Pan
- Ring Modulation Depth
- Noise Pan

## 🎛️ MIDI Implementation

Aplikacja używa standardowych MIDI Control Change messages (CC):

```
Status: 0xB0 + channel (domyślnie channel 1 = 0xB0)
Data1: CC Number (0-127)
Data2: Value (0-127)
```

Przykład - wysłanie Macro 1 z wartością 64:
```
[0xB0, 16, 64]
```

### Mapowanie CC (wybrane):

| CC# | Parameter | Module |
|-----|-----------|--------|
| 16 | Macro 1 | Macros |
| 17 | Macro 2 | Macros |
| 18 | Macro 3 | Macros |
| 19 | Macro 4 | Macros |
| 20 | Macro 5 | Macros |
| 21 | Macro 6 | Macros |
| 22 | Macro 7 | Macros |
| 23 | Macro 8 | Macros |
| 50 | Filter Drive | Filter 1 |
| 55 | Flt2 Cutoff | Filter 2 |
| 81 | ENV1 Attack | ENV 1 |
| 82 | ENV1 Decay | ENV 1 |
| 83 | ENV1 Sustain | ENV 1 |
| 84 | ENV1 Release | ENV 1 |

Pełna lista CC znajduje się w dokumentacji Hydrasynth Desktop.

## 🔧 Struktura projektu

```
hydrasynth-controller/
│
├── index.html          # Struktura UI, zakładki, kontrolki
├── app.js              # Web MIDI API, logika kontrolera
├── style.css           # Style, responsywny design
└── README.md           # Ta dokumentacja
```

## 🎨 Customizacja

### Zmiana kanału MIDI

W pliku `app.js`, linia 8:

```javascript
this.currentChannel = 0; // MIDI channel 1 (0-indexed)
```

Zmień `0` na inny kanał (0-15 dla MIDI channels 1-16).

### Dodanie własnych kontrolek

1. W `index.html` dodaj nowy `control-group`:

```html
<div class="control-group">
    <label>Nowy Parameter</label>
    <input type="range" id="newparam" class="slider" min="0" max="127" value="0" data-cc="100">
    <span class="value-display" id="newparam-value">0</span>
</div>
```

2. Zmień `data-cc="100"` na odpowiedni numer CC z dokumentacji Hydrasynth.

### Zmiana kolorów

W pliku `style.css`, sekcja `:root`:

```css
:root {
    --accent-blue: #00d4ff;      /* Kolor główny */
    --accent-purple: #7b61ff;    /* Kolor akcentu */
    --accent-green: #00ff88;     /* Kolor sukcesu */
    --bg-primary: #0a0e27;       /* Tło główne */
}
```

## 🐛 Rozwiązywanie problemów

### "Web MIDI API not supported"
- Używasz Safari lub Firefox - przełącz się na Chrome/Edge

### "No MIDI devices found"
- Sprawdź czy Hydrasynth jest podłączony przez USB
- Sprawdź czy Hydrasynth jest włączony
- Spróbuj odłączyć i podłączyć ponownie
- W systemie sprawdź czy urządzenie jest widoczne (System Settings > MIDI)

### Suwaki nie wysyłają MIDI
- Kliknij "Connect MIDI"
- Sprawdź MIDI log na dole strony
- Sprawdź czy status pokazuje "Connected"

### iPad/Android nie widzi Hydrasynth
- Upewnij się że używasz adaptera USB (Lightning/USB-C na USB-A)
- Niektóre adaptery wymagają zewnętrznego zasilania
- Spróbuj USB hub z zasilaniem
- Otwórz stronę w Chrome (nie w Safari!)

### Wartości nie aktualizują się z Hydrasynth
- Sprawdź czy Hydrasynth wysyła MIDI (MIDI Settings w Hydrasynth)
- Upewnij się że kanał MIDI jest zgodny
- Sprawdź MIDI log - powinny pokazywać się "Received CC" messages

## 📝 Dalszy rozwój

Możliwe rozszerzenia:

- [ ] Preset browser/manager
- [ ] Wizualizacja waveform
- [ ] Zapis/odtwarzanie automatyzacji
- [ ] MIDI learn dla własnego mapowania
- [ ] Dark/Light theme toggle
- [ ] Touch-optimized knobs (rotary controls)
- [ ] WebSockets dla multi-device sync
- [ ] PWA support (instalacja jako aplikacja)

## 📄 Licencja

MIT License - możesz swobodnie używać, modyfikować i dystrybuować.

## 🙏 Credits

- ASM (Ashun Sound Machines) za Hydrasynth Desktop
- Web MIDI API Community

## 📧 Kontakt

Jeśli masz pytania lub sugestie, otwórz issue na GitHub.

---

**Enjoy controlling your Hydrasynth! 🎶**

