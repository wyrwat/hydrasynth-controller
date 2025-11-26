// Hydrasynth Desktop MIDI Controller
// Web MIDI API Implementation

class HydrasynthController {
    constructor() {
        this.midiAccess = null;
        this.midiInput = null;
        this.midiOutput = null;
        this.currentChannel = 0; // MIDI channel 1 (0-indexed)
        
        // Store macro assignments - maps CC numbers to their assigned parameter names
        this.macroAssignments = {
            16: null, 17: null, 18: null, 19: null,
            20: null, 21: null, 22: null, 23: null
        };
        
        // Track recent CC activity to detect assignments
        this.recentCCActivity = {};
        
        // Current patch info
        this.currentPatch = {
            bank: 0,
            program: 0,
            name: 'Unknown'
        };
        
        this.init();
    }

    async init() {
        // Check if Web MIDI API is supported
        if (!navigator.requestMIDIAccess) {
            this.log('❌ Web MIDI API not supported in this browser', 'error');
            alert('Web MIDI API is not supported. Please use Chrome, Edge, or Opera.');
            return;
        }

        this.setupUI();
        this.log('✅ Ready to connect. Click "Connect MIDI" button.', 'info');
    }

    async connectMIDI() {
        try {
            this.log('🔌 Requesting MIDI access...', 'info');
            // Request SysEx access for patch name retrieval
            this.midiAccess = await navigator.requestMIDIAccess({ sysex: true });
            
            this.log('✅ MIDI access granted!', 'success');
            
            // List available devices
            this.listDevices();
            
            // Try to auto-connect to Hydrasynth
            this.autoConnect();
            
            // Listen for device changes
            this.midiAccess.onstatechange = (e) => {
                this.log(`🔄 MIDI device ${e.port.state}: ${e.port.name}`, 'info');
                this.autoConnect();
            };
            
        } catch (err) {
            this.log(`❌ Failed to get MIDI access: ${err}`, 'error');
            alert('Failed to access MIDI. Make sure you granted permission.');
        }
    }

    listDevices() {
        this.log('--- Available MIDI Devices ---', 'info');
        
        const inputs = Array.from(this.midiAccess.inputs.values());
        const outputs = Array.from(this.midiAccess.outputs.values());
        
        if (inputs.length === 0) {
            this.log('No MIDI input devices found', 'warning');
        } else {
            inputs.forEach(input => {
                this.log(`📥 INPUT: ${input.name}`, 'info');
            });
        }
        
        if (outputs.length === 0) {
            this.log('No MIDI output devices found', 'warning');
        } else {
            outputs.forEach(output => {
                this.log(`📤 OUTPUT: ${output.name}`, 'info');
            });
        }
    }

    autoConnect() {
        // Try to find Hydrasynth devices
        const inputs = Array.from(this.midiAccess.inputs.values());
        const outputs = Array.from(this.midiAccess.outputs.values());
        
        // Look for Hydrasynth in device names
        let hydrasynthInput = inputs.find(input => 
            input.name.toLowerCase().includes('hydrasynth') ||
            input.name.toLowerCase().includes('hydra')
        );
        
        let hydrasynthOutput = outputs.find(output => 
            output.name.toLowerCase().includes('hydrasynth') ||
            output.name.toLowerCase().includes('hydra')
        );
        
        // If no Hydrasynth found, use first available device
        if (!hydrasynthInput && inputs.length > 0) {
            hydrasynthInput = inputs[0];
            this.log('⚠️ No Hydrasynth found, using first available input', 'warning');
        }
        
        if (!hydrasynthOutput && outputs.length > 0) {
            hydrasynthOutput = outputs[0];
            this.log('⚠️ No Hydrasynth found, using first available output', 'warning');
        }
        
        // Connect to devices
        if (hydrasynthInput) {
            this.midiInput = hydrasynthInput;
            this.midiInput.onmidimessage = (msg) => this.handleMIDIMessage(msg);
            this.log(`✅ Connected to input: ${this.midiInput.name}`, 'success');
        }
        
        if (hydrasynthOutput) {
            this.midiOutput = hydrasynthOutput;
            this.log(`✅ Connected to output: ${this.midiOutput.name}`, 'success');
        }
        
        // Update connection status
        if (this.midiInput && this.midiOutput) {
            this.updateConnectionStatus(true);
        }
    }

    handleMIDIMessage(message) {
        const [status, data1, data2] = message.data;
        const command = status & 0xf0;
        const channel = status & 0x0f;
        
        // SysEx message (0xF0) - might contain patch name
        if (status === 0xF0) {
            this.handleSysExMessage(message.data);
            return;
        }
        
        // Program Change (0xC0) - Patch selection
        if (command === 0xC0) {
            this.currentPatch.program = data1;
            this.currentPatch.name = this.getPatchName(this.currentPatch.bank, data1);
            this.updatePatchDisplay();
            this.log(`🎵 Program Change: ${data1} (${this.currentPatch.name})`, 'received');
            return;
        }
        
        // Control Change (0xB0)
        if (command === 0xB0) {
            const cc = data1;
            const value = data2;
            
            // Bank Select MSB (CC 0)
            if (cc === 0) {
                this.currentPatch.bank = value;
                this.updatePatchDisplay();
                this.log(`🏦 Bank Select: ${value}`, 'received');
                return;
            }
            
            // Track CC activity for assignment detection
            this.recentCCActivity[cc] = {
                value: value,
                timestamp: Date.now(),
                name: this.getCCName(cc)
            };
            
            // Auto-detect macro assignments
            this.detectMacroAssignment(cc);
            
            // Update CC Monitor
            this.updateCCMonitor(cc, value);
            
            this.log(`📨 Received CC ${cc} = ${value} (channel ${channel + 1})`, 'received');
            
            // Update UI slider if we have a control for this CC
            const slider = document.querySelector(`[data-cc="${cc}"]`);
            if (slider) {
                slider.value = value;
                this.updateValueDisplay(slider);
            }
        }
    }
    
    handleSysExMessage(data) {
        // SysEx messages from Hydrasynth can contain patch names and other data
        // Format: F0 00 00 0E 2D [device] [message type] [data...] F7
        
        if (data.length < 7) return;
        
        // Check if it's an ASM (Ashun Sound Machines) message
        if (data[1] === 0x00 && data[2] === 0x00 && data[3] === 0x0E && data[4] === 0x2D) {
            this.log('📦 Received SysEx message from Hydrasynth', 'received');
            // Here we could decode patch names if Hydrasynth sends them
            // This would require more detailed knowledge of Hydrasynth's SysEx protocol
        }
    }
    
    getPatchName(bank, program) {
        // This is a placeholder. In a full implementation, you would:
        // 1. Request patch name via SysEx
        // 2. Store patch names in a database
        // 3. Load factory patch names from a JSON file
        
        // For now, return a generic name
        return `Patch ${program}`;
    }
    
    updatePatchDisplay() {
        // Desktop elements
        const patchNameEl = document.getElementById('patchName');
        const bankNumberEl = document.getElementById('bankNumber');
        const programNumberEl = document.getElementById('programNumber');
        
        if (patchNameEl) {
            patchNameEl.textContent = this.currentPatch.name.toUpperCase();
        }
        
        if (bankNumberEl) {
            bankNumberEl.textContent = String(this.currentPatch.bank).padStart(3, '0');
        }
        
        if (programNumberEl) {
            programNumberEl.textContent = String(this.currentPatch.program).padStart(3, '0');
        }
        
        // Mobile elements
        const patchNameMobile = document.getElementById('patchNameMobile');
        const bankNumberMobile = document.getElementById('bankNumberMobile');
        const programNumberMobile = document.getElementById('programNumberMobile');
        
        if (patchNameMobile) {
            patchNameMobile.textContent = this.currentPatch.name.toUpperCase();
        }
        
        if (bankNumberMobile) {
            bankNumberMobile.textContent = String(this.currentPatch.bank).padStart(3, '0');
        }
        
        if (programNumberMobile) {
            programNumberMobile.textContent = String(this.currentPatch.program).padStart(3, '0');
        }
    }
    
    editNumber(element, type, min, max) {
        const currentValue = type === 'bank' ? this.currentPatch.bank : this.currentPatch.program;
        const input = document.createElement('input');
        input.type = 'number';
        input.min = min;
        input.max = max;
        input.value = currentValue;
        input.className = 'number-edit';
        
        const finishEdit = () => {
            let newValue = parseInt(input.value);
            if (isNaN(newValue) || newValue < min || newValue > max) {
                newValue = currentValue;
            }
            
            element.textContent = newValue;
            input.remove();
            
            // Send MIDI message
            if (type === 'bank') {
                this.sendBankSelect(newValue);
            } else {
                this.sendProgramChange(newValue);
            }
        };
        
        input.addEventListener('blur', finishEdit);
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                finishEdit();
            } else if (e.key === 'Escape') {
                element.textContent = currentValue;
                input.remove();
            }
        });
        
        element.textContent = '';
        element.appendChild(input);
        input.focus();
        input.select();
    }
    
    editValueDisplay(display) {
        // Find the associated slider
        const controlGroup = display.closest('.control-group');
        if (!controlGroup) return;
        
        const slider = controlGroup.querySelector('.slider');
        if (!slider) return;
        
        const cc = parseInt(slider.dataset.cc);
        const currentValue = parseInt(slider.value);
        
        const input = document.createElement('input');
        input.type = 'number';
        input.min = 0;
        input.max = 127;
        input.value = currentValue;
        input.className = 'number-edit';
        
        const finishEdit = () => {
            let newValue = parseInt(input.value);
            if (isNaN(newValue) || newValue < 0 || newValue > 127) {
                newValue = currentValue;
            }
            
            // Update slider and display
            slider.value = newValue;
            this.updateValueDisplay(slider);
            input.remove();
            
            // Send MIDI message
            this.sendCC(cc, newValue);
        };
        
        input.addEventListener('blur', finishEdit);
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                finishEdit();
            } else if (e.key === 'Escape') {
                this.updateValueDisplay(slider);
                input.remove();
            }
        });
        
        display.textContent = '';
        display.appendChild(input);
        input.focus();
        input.select();
    }
    
    detectMacroAssignment(cc) {
        // Check if this is a non-macro CC that changed recently
        // and if there's a macro that also changed around the same time
        const isMacro = cc >= 16 && cc <= 23;
        if (isMacro) return;
        
        const now = Date.now();
        const timeWindow = 100; // 100ms window to detect simultaneous changes
        
        // Look for macros that changed around the same time
        for (let macroCC = 16; macroCC <= 23; macroCC++) {
            const macroActivity = this.recentCCActivity[macroCC];
            const paramActivity = this.recentCCActivity[cc];
            
            if (macroActivity && paramActivity) {
                const timeDiff = Math.abs(macroActivity.timestamp - paramActivity.timestamp);
                
                if (timeDiff < timeWindow) {
                    // Likely assignment detected
                    const paramName = this.getCCName(cc);
                    if (paramName !== `CC ${cc}`) {
                        this.macroAssignments[macroCC] = {
                            cc: cc,
                            name: paramName
                        };
                        this.updateMacroLabel(macroCC);
                        this.log(`🎯 Detected: Macro ${macroCC - 15} → ${paramName}`, 'success');
                    }
                }
            }
        }
    }
    
    getCCName(cc) {
        // Map of CC numbers to parameter names
        const ccMap = {
            // Macros
            16: 'Macro 1', 17: 'Macro 2', 18: 'Macro 3', 19: 'Macro 4',
            20: 'Macro 5', 21: 'Macro 6', 22: 'Macro 7', 23: 'Macro 8',
            // Mixer
            8: 'Noise Pan', 43: 'RM12 Depth', 44: 'OSC1 Vol', 45: 'OSC1 Pan',
            46: 'OSC2 Pan', 47: 'OSC2 Vol', 48: 'OSC3 Vol', 49: 'OSC3 Pan',
            // Filters
            50: 'Filter 1 Drive', 51: 'Filter 1 Keytrack', 52: 'Filter 1 LFO1amt',
            53: 'Filter 1 Vel Env', 54: 'Filter 1 ENV1amt', 55: 'Flt2 Cutoff',
            56: 'Flt2 Res', 57: 'Flt2 Type',
            // LFOs
            70: 'LFO1 Gain', 72: 'LFO1 Rate', 73: 'LFO2 Rate', 74: 'LFO2 Cutoff',
            75: 'LFO3 Gain', 76: 'LFO3 Rate', 77: 'LFO4 Gain', 78: 'LFO4 Rate',
            // Envelopes
            81: 'ENV1 Attack', 82: 'ENV1 Decay', 83: 'ENV1 Sustain', 84: 'ENV1 Release',
            85: 'ENV2 Attack', 86: 'ENV2 Decay', 87: 'ENV2 Sustain', 88: 'ENV2 Release'
        };
        
        return ccMap[cc] || `CC ${cc}`;
    }
    
    updateMacroLabel(macroCC) {
        const macroNum = macroCC - 15;
        const slider = document.querySelector(`[data-cc="${macroCC}"]`);
        if (!slider) return;
        
        const controlGroup = slider.closest('.control-group');
        if (!controlGroup) return;
        
        const label = controlGroup.querySelector('label');
        if (!label) return;
        
        const assignment = this.macroAssignments[macroCC];
        if (assignment) {
            label.innerHTML = `Macro ${macroNum} <span class="macro-assignment">→ ${assignment.name}</span>`;
            controlGroup.classList.add('macro-assigned');
        } else {
            label.textContent = `Macro ${macroNum}`;
            controlGroup.classList.remove('macro-assigned');
        }
        
        // Save assignments whenever they're updated
        this.saveMacroAssignments();
    }

    sendCC(cc, value) {
        if (!this.midiOutput) {
            this.log('❌ No MIDI output connected', 'error');
            return;
        }
        
        // Control Change message: [0xB0 + channel, CC number, value]
        const message = [0xB0 + this.currentChannel, cc, value];
        this.midiOutput.send(message);
        
        this.log(`📤 Sent CC ${cc} = ${value}`, 'sent');
    }
    
    sendProgramChange(program) {
        if (!this.midiOutput) {
            this.log('❌ No MIDI output connected', 'error');
            return;
        }
        
        // Program Change message: [0xC0 + channel, program number]
        const message = [0xC0 + this.currentChannel, program];
        this.midiOutput.send(message);
        
        this.currentPatch.program = program;
        this.currentPatch.name = this.getPatchName(this.currentPatch.bank, program);
        this.updatePatchDisplay();
        this.log(`📤 Sent Program Change: ${program} (${this.currentPatch.name})`, 'sent');
    }
    
    sendBankSelect(bank) {
        if (!this.midiOutput) {
            this.log('❌ No MIDI output connected', 'error');
            return;
        }
        
        // Bank Select MSB: CC 0
        const message = [0xB0 + this.currentChannel, 0, bank];
        this.midiOutput.send(message);
        
        this.currentPatch.bank = bank;
        this.updatePatchDisplay();
        this.log(`📤 Sent Bank Select: ${bank}`, 'sent');
    }
    
    changePatch(direction) {
        let newProgram = this.currentPatch.program + direction;
        
        // Wrap around: 0-127
        if (newProgram < 0) newProgram = 127;
        if (newProgram > 127) newProgram = 0;
        
        this.sendProgramChange(newProgram);
    }
    
    changeBank(direction) {
        let newBank = this.currentPatch.bank + direction;
        
        // Wrap around: 0-127
        if (newBank < 0) newBank = 127;
        if (newBank > 127) newBank = 0;
        
        this.sendBankSelect(newBank);
    }

    setupUI() {
        // Load saved macro assignments
        this.loadMacroAssignments();
        
        // Connect button (desktop)
        const connectBtn = document.getElementById('connectBtn');
        if (connectBtn) {
            connectBtn.addEventListener('click', () => this.connectMIDI());
        }
        
        // Connect button (mobile)
        const connectBtnMobile = document.getElementById('connectBtnMobile');
        if (connectBtnMobile) {
            connectBtnMobile.addEventListener('click', () => this.connectMIDI());
        }
        
        // Patch navigation buttons (desktop)
        const prevPatchBtn = document.getElementById('prevPatchBtn');
        const nextPatchBtn = document.getElementById('nextPatchBtn');
        const prevBankBtn = document.getElementById('prevBankBtn');
        const nextBankBtn = document.getElementById('nextBankBtn');
        
        if (prevPatchBtn) prevPatchBtn.addEventListener('click', () => this.changePatch(-1));
        if (nextPatchBtn) nextPatchBtn.addEventListener('click', () => this.changePatch(1));
        if (prevBankBtn) prevBankBtn.addEventListener('click', () => this.changeBank(-1));
        if (nextBankBtn) nextBankBtn.addEventListener('click', () => this.changeBank(1));
        
        // Patch navigation buttons (mobile)
        const prevPatchBtnMobile = document.getElementById('prevPatchBtnMobile');
        const nextPatchBtnMobile = document.getElementById('nextPatchBtnMobile');
        const prevBankBtnMobile = document.getElementById('prevBankBtnMobile');
        const nextBankBtnMobile = document.getElementById('nextBankBtnMobile');
        
        if (prevPatchBtnMobile) prevPatchBtnMobile.addEventListener('click', () => this.changePatch(-1));
        if (nextPatchBtnMobile) nextPatchBtnMobile.addEventListener('click', () => this.changePatch(1));
        if (prevBankBtnMobile) prevBankBtnMobile.addEventListener('click', () => this.changeBank(-1));
        if (nextBankBtnMobile) nextBankBtnMobile.addEventListener('click', () => this.changeBank(1));
        
        // Click to edit bank/program numbers (desktop)
        const bankNumber = document.getElementById('bankNumber');
        const programNumber = document.getElementById('programNumber');
        
        if (bankNumber) {
            bankNumber.addEventListener('click', (e) => {
                this.editNumber(e.target, 'bank', 0, 127);
            });
        }
        if (programNumber) {
            programNumber.addEventListener('click', (e) => {
                this.editNumber(e.target, 'program', 0, 127);
            });
        }
        
        // Click to edit bank/program numbers (mobile)
        const bankNumberMobile = document.getElementById('bankNumberMobile');
        const programNumberMobile = document.getElementById('programNumberMobile');
        
        if (bankNumberMobile) {
            bankNumberMobile.addEventListener('click', (e) => {
                this.editNumber(e.target, 'bank', 0, 127);
            });
        }
        if (programNumberMobile) {
            programNumberMobile.addEventListener('click', (e) => {
                this.editNumber(e.target, 'program', 0, 127);
            });
        }
        
        // Tab switching
        const tabBtns = document.querySelectorAll('.tab-btn');
        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                // Remove active class from all tabs
                tabBtns.forEach(b => b.classList.remove('active'));
                document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
                
                // Add active class to clicked tab
                btn.classList.add('active');
                const tabId = btn.dataset.tab;
                document.getElementById(tabId).classList.add('active');
            });
        });
        
        // Setup all sliders
        const sliders = document.querySelectorAll('.slider');
        sliders.forEach(slider => {
            // Update display on input
            slider.addEventListener('input', (e) => {
                this.updateValueDisplay(slider);
            });
            
            // Send MIDI on change (when user releases slider)
            slider.addEventListener('change', (e) => {
                const cc = parseInt(slider.dataset.cc);
                const value = parseInt(slider.value);
                this.sendCC(cc, value);
            });
            
            // Initialize display
            this.updateValueDisplay(slider);
        });
        
        // Make value displays clickable on mobile
        const valueDisplays = document.querySelectorAll('.value-display');
        valueDisplays.forEach(display => {
            display.addEventListener('click', (e) => {
                this.editValueDisplay(display);
            });
        });
        
        // Add right-click menu for macro assignment clearing
        const macroSliders = document.querySelectorAll('#macros .control-group');
        macroSliders.forEach(group => {
            group.addEventListener('contextmenu', (e) => {
                e.preventDefault();
                const slider = group.querySelector('.slider');
                const cc = parseInt(slider.dataset.cc);
                this.clearMacroAssignment(cc);
            });
        });
    }
    
    loadMacroAssignments() {
        try {
            const saved = localStorage.getItem('hydrasynth-macro-assignments');
            if (saved) {
                this.macroAssignments = JSON.parse(saved);
                // Update all macro labels
                for (let macroCC = 16; macroCC <= 23; macroCC++) {
                    this.updateMacroLabel(macroCC);
                }
                this.log('✅ Loaded saved macro assignments', 'success');
            }
        } catch (err) {
            this.log('⚠️ Could not load saved macro assignments', 'warning');
        }
    }
    
    saveMacroAssignments() {
        try {
            localStorage.setItem('hydrasynth-macro-assignments', JSON.stringify(this.macroAssignments));
        } catch (err) {
            this.log('⚠️ Could not save macro assignments', 'warning');
        }
    }
    
    clearMacroAssignment(macroCC) {
        this.macroAssignments[macroCC] = null;
        this.updateMacroLabel(macroCC);
        this.saveMacroAssignments();
        this.log(`🗑️ Cleared Macro ${macroCC - 15} assignment`, 'info');
    }
    
    updateCCMonitor(cc, value) {
        const monitorList = document.getElementById('ccMonitorList');
        if (!monitorList) return;
        
        // Remove empty message if it exists
        const emptyMsg = monitorList.querySelector('.cc-monitor-empty');
        if (emptyMsg) {
            emptyMsg.remove();
        }
        
        // Check if this CC already has a row
        let row = monitorList.querySelector(`[data-cc="${cc}"]`);
        
        if (!row) {
            // Create new row
            row = document.createElement('div');
            row.className = 'cc-monitor-row';
            row.dataset.cc = cc;
            row.innerHTML = `
                <span class="cc-number">${cc}</span>
                <span class="cc-name">${this.getCCName(cc)}</span>
                <span class="cc-value">${value}</span>
                <span class="cc-time">${new Date().toLocaleTimeString()}</span>
            `;
            
            // Insert in order by CC number
            let inserted = false;
            const rows = monitorList.querySelectorAll('.cc-monitor-row');
            for (let existingRow of rows) {
                const existingCC = parseInt(existingRow.dataset.cc);
                if (cc < existingCC) {
                    monitorList.insertBefore(row, existingRow);
                    inserted = true;
                    break;
                }
            }
            if (!inserted) {
                monitorList.appendChild(row);
            }
            
            // Add fade-in animation
            row.classList.add('cc-monitor-new');
            setTimeout(() => row.classList.remove('cc-monitor-new'), 500);
        } else {
            // Update existing row
            row.querySelector('.cc-value').textContent = value;
            row.querySelector('.cc-time').textContent = new Date().toLocaleTimeString();
            
            // Flash the row
            row.classList.add('cc-monitor-updated');
            setTimeout(() => row.classList.remove('cc-monitor-updated'), 300);
        }
    }

    updateValueDisplay(slider) {
        const value = slider.value;
        const displayId = slider.id + '-value';
        const display = document.getElementById(displayId);
        if (display) {
            display.textContent = value;
        }
    }

    updateConnectionStatus(connected) {
        // Desktop status
        const statusEl = document.getElementById('status');
        if (statusEl) {
            if (connected) {
                statusEl.textContent = 'Connected';
                statusEl.className = 'status connected';
            } else {
                statusEl.textContent = 'Disconnected';
                statusEl.className = 'status disconnected';
            }
        }
        
        // Mobile status
        const statusMobile = document.getElementById('statusMobile');
        if (statusMobile) {
            if (connected) {
                statusMobile.textContent = 'Connected';
                statusMobile.className = 'status connected';
            } else {
                statusMobile.textContent = 'Disconnected';
                statusMobile.className = 'status disconnected';
            }
        }
    }

    log(message, type = 'info') {
        const timestamp = new Date().toLocaleTimeString();
        const logEntry = document.createElement('div');
        logEntry.className = `log-entry log-${type}`;
        logEntry.textContent = `[${timestamp}] ${message}`;
        
        // Desktop log
        const logEl = document.getElementById('midiLog');
        if (logEl) {
            logEl.appendChild(logEntry.cloneNode(true));
            logEl.scrollTop = logEl.scrollHeight;
            while (logEl.children.length > 50) {
                logEl.removeChild(logEl.firstChild);
            }
        }
        
        // Mobile log
        const logMobile = document.getElementById('midiLogMobile');
        if (logMobile) {
            logMobile.appendChild(logEntry.cloneNode(true));
            logMobile.scrollTop = logMobile.scrollHeight;
            while (logMobile.children.length > 50) {
                logMobile.removeChild(logMobile.firstChild);
            }
        }
        
        // Also log to console
        console.log(`[Hydrasynth] ${message}`);
    }
}

// Initialize controller when page loads
let controller;
window.addEventListener('DOMContentLoaded', () => {
    controller = new HydrasynthController();
});

