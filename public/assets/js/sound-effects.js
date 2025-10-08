/**
 * Advanced Sound Effects System for LCM Master Pro
 * Professional audio implementation using Web Audio API and Tone.js
 */

class SoundEffectsEngine {
    constructor() {
        this.isEnabled = true;
        this.volume = 0.7;
        this.audioContext = null;
        this.soundBuffer = new Map();
        this.musicEnabled = true;
        this.sfxEnabled = true;
        
        this.initializeAudio();
        this.loadSoundEffects();
    }
    
    async initializeAudio() {
        try {
            // Initialize Tone.js if available
            if (typeof Tone !== 'undefined') {
                await Tone.start();
                this.toneInitialized = true;
                
                // Create master volume control
                this.masterVolume = new Tone.Volume(-10).toDestination();
                
                // Create sound effects chain
                this.sfxChain = new Tone.Gain(this.volume).connect(this.masterVolume);
                this.musicChain = new Tone.Gain(this.volume * 0.3).connect(this.masterVolume);
                
                // Advanced audio system initialized
            } else {
                // Fallback to Web Audio API
                this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
                // Basic audio system initialized
            }
        } catch (error) {
            this.isEnabled = false;
        }
    }
    
    loadSoundEffects() {
        if (!this.toneInitialized) {
            this.loadBasicSounds();
            return;
        }
        
        // Advanced sound effects with Tone.js
        this.sounds = {
            // Correct answer sounds
            correct: {
                primary: this.createMelodySound([523.25, 659.25, 783.99], 0.3, 'sine'),
                streak: this.createMelodySound([440, 523.25, 659.25, 783.99], 0.4, 'sine'),
                perfect: this.createMelodySound([523.25, 659.25, 783.99, 1046.50], 0.5, 'sine')
            },
            
            // Incorrect answer sounds
            incorrect: {
                primary: this.createToneSound(220, 0.4, 'triangle'),
                gentle: this.createToneSound(174.61, 0.3, 'sine')
            },
            
            // UI interaction sounds
            ui: {
                click: this.createClickSound(),
                hover: this.createToneSound(880, 0.1, 'sine'),
                swipe: this.createSweepSound(),
                pop: this.createPopSound()
            },
            
            // Achievement sounds
            achievement: {
                unlock: this.createAchievementSound(),
                levelUp: this.createLevelUpSound(),
                streak: this.createStreakSound()
            },
            
            // Game state sounds
            game: {
                start: this.createGameStartSound(),
                timeWarning: this.createWarningSound(),
                timeUp: this.createTimeUpSound(),
                pause: this.createToneSound(440, 0.2, 'sine'),
                resume: this.createToneSound(523.25, 0.2, 'sine')
            },
            
            // Background music
            music: {
                ambient: this.createAmbientMusic(),
                focus: this.createFocusMusic()
            }
        };
    }
    
    loadBasicSounds() {
        // Fallback basic sounds for older browsers
        this.sounds = {
            correct: { primary: () => this.playFrequency(523.25, 0.3) },
            incorrect: { primary: () => this.playFrequency(220, 0.4) },
            ui: { 
                click: () => this.playFrequency(800, 0.1),
                hover: () => this.playFrequency(900, 0.05)
            },
            achievement: { unlock: () => this.playFrequency(659.25, 0.5) }
        };
    }
    
    // Tone.js sound creators
    createMelodySound(frequencies, duration, wave = 'sine') {
        if (!this.toneInitialized) return null;
        
        return () => {
            const synth = new Tone.Synth({
                oscillator: { type: wave },
                envelope: { attack: 0.01, decay: 0.1, sustain: 0.3, release: 0.2 }
            }).connect(this.sfxChain);
            
            const interval = duration / frequencies.length;
            frequencies.forEach((freq, index) => {
                synth.triggerAttackRelease(freq, interval * 0.8, `+${interval * index}`);
            });
            
            setTimeout(() => synth.dispose(), duration * 1000 + 1000);
        };
    }
    
    createToneSound(frequency, duration, wave = 'sine') {
        if (!this.toneInitialized) return null;
        
        return () => {
            const synth = new Tone.Synth({
                oscillator: { type: wave },
                envelope: { attack: 0.01, decay: 0.1, sustain: 0.5, release: 0.3 }
            }).connect(this.sfxChain);
            
            synth.triggerAttackRelease(frequency, duration);
            setTimeout(() => synth.dispose(), duration * 1000 + 1000);
        };
    }
    
    createClickSound() {
        if (!this.toneInitialized) return null;
        
        return () => {
            const noise = new Tone.Noise({
                type: 'pink',
                volume: -15
            }).connect(this.sfxChain);
            
            const envelope = new Tone.AmplitudeEnvelope({
                attack: 0.001,
                decay: 0.05,
                sustain: 0,
                release: 0.05
            }).connect(this.sfxChain);
            
            noise.connect(envelope);
            envelope.triggerAttackRelease(0.05);
            
            setTimeout(() => {
                noise.dispose();
                envelope.dispose();
            }, 200);
        };
    }
    
    createPopSound() {
        if (!this.toneInitialized) return null;
        
        return () => {
            const synth = new Tone.MembraneSynth({
                pitchDecay: 0.05,
                octaves: 2,
                envelope: { attack: 0.001, decay: 0.4, sustain: 0.01, release: 1.4 }
            }).connect(this.sfxChain);
            
            synth.triggerAttackRelease('C4', '8n');
            setTimeout(() => synth.dispose(), 2000);
        };
    }
    
    createSweepSound() {
        if (!this.toneInitialized) return null;
        
        return () => {
            const synth = new Tone.Synth().connect(this.sfxChain);
            synth.frequency.setValueAtTime(200, Tone.now());
            synth.frequency.linearRampToValueAtTime(600, Tone.now() + 0.2);
            synth.triggerAttackRelease(0.2);
            setTimeout(() => synth.dispose(), 1000);
        };
    }
    
    createAchievementSound() {
        if (!this.toneInitialized) return null;
        
        return () => {
            const melody = [523.25, 659.25, 783.99, 1046.50, 783.99, 1046.50];
            const synth = new Tone.Synth({
                oscillator: { type: 'triangle' },
                envelope: { attack: 0.01, decay: 0.1, sustain: 0.3, release: 0.5 }
            }).connect(this.sfxChain);
            
            melody.forEach((freq, index) => {
                synth.triggerAttackRelease(freq, '8n', `+${index * 0.15}`);
            });
            
            setTimeout(() => synth.dispose(), 2000);
        };
    }
    
    createLevelUpSound() {
        if (!this.toneInitialized) return null;
        
        return () => {
            const chords = [
                [261.63, 329.63, 392.00], // C major
                [293.66, 369.99, 440.00], // D major
                [329.63, 415.30, 493.88]  // E major
            ];
            
            chords.forEach((chord, index) => {
                const synth = new Tone.PolySynth().connect(this.sfxChain);
                synth.triggerAttackRelease(chord, '4n', `+${index * 0.3}`);
                setTimeout(() => synth.dispose(), 2000);
            });
        };
    }
    
    createStreakSound() {
        if (!this.toneInitialized) return null;
        
        return () => {
            const frequencies = [440, 523.25, 659.25, 783.99, 880];
            const synth = new Tone.Synth({
                oscillator: { type: 'sine' },
                envelope: { attack: 0.01, decay: 0.05, sustain: 0.4, release: 0.2 }
            }).connect(this.sfxChain);
            
            frequencies.forEach((freq, index) => {
                synth.triggerAttackRelease(freq, '16n', `+${index * 0.08}`);
            });
            
            setTimeout(() => synth.dispose(), 1000);
        };
    }
    
    createGameStartSound() {
        if (!this.toneInitialized) return null;
        
        return () => {
            const fanfare = [523.25, 523.25, 523.25, 415.30, 622.25, 523.25, 415.30, 622.25, 523.25];
            const synth = new Tone.Synth({
                oscillator: { type: 'sawtooth' },
                envelope: { attack: 0.01, decay: 0.1, sustain: 0.6, release: 0.3 }
            }).connect(this.sfxChain);
            
            fanfare.forEach((freq, index) => {
                const duration = index < 3 ? '8n' : '4n';
                synth.triggerAttackRelease(freq, duration, `+${index * 0.2}`);
            });
            
            setTimeout(() => synth.dispose(), 3000);
        };
    }
    
    createWarningSound() {
        if (!this.toneInitialized) return null;
        
        return () => {
            const synth = new Tone.Synth({
                oscillator: { type: 'square' },
                envelope: { attack: 0.01, decay: 0.05, sustain: 0.8, release: 0.1 }
            }).connect(this.sfxChain);
            
            // Alternating high-low warning
            for (let i = 0; i < 6; i++) {
                const freq = i % 2 === 0 ? 880 : 740;
                synth.triggerAttackRelease(freq, '16n', `+${i * 0.15}`);
            }
            
            setTimeout(() => synth.dispose(), 1500);
        };
    }
    
    createTimeUpSound() {
        if (!this.toneInitialized) return null;
        
        return () => {
            const descending = [523.25, 493.88, 466.16, 440.00, 415.30, 392.00, 369.99, 349.23];
            const synth = new Tone.Synth({
                oscillator: { type: 'sawtooth' },
                envelope: { attack: 0.01, decay: 0.1, sustain: 0.7, release: 0.4 }
            }).connect(this.sfxChain);
            
            descending.forEach((freq, index) => {
                synth.triggerAttackRelease(freq, '8n', `+${index * 0.1}`);
            });
            
            setTimeout(() => synth.dispose(), 2000);
        };
    }
    
    createAmbientMusic() {
        if (!this.toneInitialized) return null;
        
        const ambientSynth = new Tone.FMSynth({
            harmonicity: 3,
            modulationIndex: 10,
            detune: 0,
            oscillator: { type: 'sine' },
            envelope: { attack: 2, decay: 1, sustain: 0.1, release: 2 },
            modulation: { type: 'square' },
            modulationEnvelope: { attack: 0.5, decay: 0, sustain: 1, release: 0.5 }
        }).connect(this.musicChain);
        
        const reverb = new Tone.Reverb({
            decay: 8,
            wet: 0.3
        }).connect(this.musicChain);
        
        ambientSynth.connect(reverb);
        
        return {
            start: () => {
                const pattern = new Tone.Pattern((time, note) => {
                    ambientSynth.triggerAttackRelease(note, '2n', time);
                }, ['C4', 'E4', 'G4', 'B4'], 'random');
                
                pattern.start(0);
                Tone.Transport.start();
                
                return { pattern, synth: ambientSynth, reverb };
            },
            stop: (instances) => {
                if (instances) {
                    instances.pattern.stop();
                    instances.synth.dispose();
                    instances.reverb.dispose();
                }
                Tone.Transport.stop();
            }
        };
    }
    
    createFocusMusic() {
        if (!this.toneInitialized) return null;
        
        return {
            start: () => {
                // Binaural beats for focus (40Hz gamma waves)
                const leftOsc = new Tone.Oscillator(200, 'sine').connect(this.musicChain);
                const rightOsc = new Tone.Oscillator(240, 'sine').connect(this.musicChain);
                
                leftOsc.start();
                rightOsc.start();
                
                return { leftOsc, rightOsc };
            },
            stop: (instances) => {
                if (instances) {
                    instances.leftOsc.stop();
                    instances.rightOsc.stop();
                    instances.leftOsc.dispose();
                    instances.rightOsc.dispose();
                }
            }
        };
    }
    
    // Fallback Web Audio API sound
    playFrequency(frequency, duration) {
        if (!this.audioContext || !this.isEnabled) return;
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        oscillator.frequency.value = frequency;
        gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(this.volume * 0.3, this.audioContext.currentTime + 0.01);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);
        
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + duration);
    }
    
    // Public API methods
    playCorrectAnswer(type = 'primary') {
        if (!this.isEnabled || !this.sfxEnabled) return;
        
        const sound = this.sounds.correct[type];
        if (sound && typeof sound === 'function') {
            sound();
        }
    }
    
    playIncorrectAnswer(type = 'primary') {
        if (!this.isEnabled || !this.sfxEnabled) return;
        
        const sound = this.sounds.incorrect[type];
        if (sound && typeof sound === 'function') {
            sound();
        }
    }
    
    playUISound(type) {
        if (!this.isEnabled || !this.sfxEnabled) return;
        
        const sound = this.sounds.ui[type];
        if (sound && typeof sound === 'function') {
            sound();
        }
    }
    
    playAchievement(type = 'unlock') {
        if (!this.isEnabled || !this.sfxEnabled) return;
        
        const sound = this.sounds.achievement[type];
        if (sound && typeof sound === 'function') {
            sound();
        }
    }
    
    playGameSound(type) {
        if (!this.isEnabled || !this.sfxEnabled) return;
        
        const sound = this.sounds.game[type];
        if (sound && typeof sound === 'function') {
            sound();
        }
    }
    
    startBackgroundMusic(type = 'ambient') {
        if (!this.isEnabled || !this.musicEnabled) return;
        
        const music = this.sounds.music[type];
        if (music && music.start) {
            this.currentMusic = music.start();
            this.currentMusicType = type;
        }
    }
    
    stopBackgroundMusic() {
        if (this.currentMusic && this.sounds.music[this.currentMusicType]) {
            this.sounds.music[this.currentMusicType].stop(this.currentMusic);
            this.currentMusic = null;
            this.currentMusicType = null;
        }
    }
    
    // Settings
    setVolume(volume) {
        this.volume = Math.max(0, Math.min(1, volume));
        if (this.masterVolume) {
            this.masterVolume.volume.value = this.volume * 20 - 20; // Convert to dB
        }
    }
    
    toggleSFX() {
        this.sfxEnabled = !this.sfxEnabled;
        return this.sfxEnabled;
    }
    
    toggleMusic() {
        this.musicEnabled = !this.musicEnabled;
        if (!this.musicEnabled) {
            this.stopBackgroundMusic();
        }
        return this.musicEnabled;
    }
    
    toggleAll() {
        this.isEnabled = !this.isEnabled;
        if (!this.isEnabled) {
            this.stopBackgroundMusic();
        }
        return this.isEnabled;
    }
}