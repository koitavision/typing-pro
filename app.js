/**
 * TypeMaster Pro - Dactylography Training Application
 * A professional typing trainer with modern UI/UX
 */

// ===== State Management =====
const AppState = {
    // User settings
    theme: localStorage.getItem('theme') || 'system',
    keyboardLayout: localStorage.getItem('keyboardLayout') || 'qwerty',
    keySoundEnabled: localStorage.getItem('keySoundEnabled') !== 'false',
    soundProfile: localStorage.getItem('soundProfile') || 'clicky',
    particleEffectsEnabled: localStorage.getItem('particleEffectsEnabled') !== 'false',
    ghostModeEnabled: localStorage.getItem('ghostModeEnabled') !== 'false',
    ghostType: localStorage.getItem('ghostType') || 'record',
    fingerGuideEnabled: localStorage.getItem('fingerGuideEnabled') === 'true',
    
    // Test state
    isTesting: false,
    isPaused: false,
    testDuration: parseInt(localStorage.getItem('testDuration')) || 30,
    testMode: localStorage.getItem('testMode') || 'random',
    testStartTime: null,
    testEndTime: null,
    
    // Statistics & RPG
    xp: parseInt(localStorage.getItem('userXP')) || 0,
    level: parseInt(localStorage.getItem('userLevel')) || 1,
    sessions: JSON.parse(localStorage.getItem('typingSessions')) || [],
    totalPracticedTime: parseInt(localStorage.getItem('totalPracticedTime')) || 0,
    lessonsProgress: JSON.parse(localStorage.getItem('lessonsProgress')) || {},
    highScore: parseInt(localStorage.getItem('typingHighScore')) || 0,
    keyErrors: JSON.parse(localStorage.getItem('keyErrors')) || {},
    keyTimes: JSON.parse(localStorage.getItem('keyTimes')) || {},
    unlockedAchievements: JSON.parse(localStorage.getItem('unlockedAchievements')) || [],
    
    // Daily Challenges
    dailyGoal: 50,
    dailyGoalReached: localStorage.getItem('dailyGoalDate') === new Date().toLocaleDateString(),
    
    // Current test data
    words: [],
    currentWordIndex: 0,
    correctWords: 0,
    incorrectWords: 0,
    errors: 0,
    combo: 0,
    maxCombo: 0,
    currentLessonId: null,
    customText: localStorage.getItem('customText') || "",
    
    // Tracking for Heatmap
    lastKeyPressTime: null,
    
    // timer
    timer: null,
    timeLeft: 0,
    ghostInterval: null,

    // Multiplayer state
    peer: null,
    conn: null,
    isMultiplayer: false,
    isHost: false,
    opponentProgress: 0,
    opponentWPM: 0,
    opponentReady: false,
    myReady: false
};

// ===== Constants =====
const ACHIEVEMENTS = [
    { id: 'speed-demon', title: 'Éclair', desc: 'Dépasser 100 WPM', condition: (s) => s.wpm >= 100, icon: '⚡' },
    { id: 'perfectionist', title: 'Perfectionniste', desc: '100% de précision', condition: (s) => s.accuracy === 100 && s.wpm > 20, icon: '🎯' },
    { id: 'marathon', title: 'Marathonien', desc: 'Pratiquer 1 heure au total', condition: () => AppState.totalPracticedTime >= 60, icon: '🏃' },
    { id: 'night-owl', title: 'Oiseau de nuit', desc: 'Taper après minuit', condition: () => new Date().getHours() < 5, icon: '🦉' }
];

const WORD_SETS = {
    random: ['le', 'la', 'les', 'un', 'une', 'du', 'des', 'et', 'de', 'en', 'je', 'tu', 'il', 'elle', 'nous', 'vous', 'ils', 'elles', 'bonjour', 'merci', 'maison', 'chat', 'chien', 'voiture', 'livre'],
    words: ['abandonner', 'absolu', 'accepter', 'accident', 'action', 'activer', 'adapter', 'addition', 'admirer', 'adopter', 'adorer', 'afficher', 'agréable', 'aider', 'aimer', 'analyser'],
    phrases: [
        "Le succès n'est pas final, l'échec n'est pas fatal.",
        "La vie est un mystère qu'il faut vivre.",
        "Il n'y a qu'une façon d'apprendre. C'est par l'action.",
        "L'imagination est plus importante que le savoir."
    ],
    code: [
        'function', 'const', 'let', 'var', 'return', 'if', 'else', 'for', 'while', 'switch', 'case', 'break', 'try', 'catch', 'async', 'await', 'Promise', 'console.log'
    ]
};

const KEYBOARD_LAYOUTS = {
    qwerty: [
        ['`', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '=', 'Backspace'],
        ['Tab', 'q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', '[', ']', '\\'],
        ['Caps', 'a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', "'", 'Enter'],
        ['Shift', 'z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/', 'Shift'],
        ['Ctrl', 'Win', 'Alt', ' ', 'Alt', 'Win', 'Menu', 'Ctrl']
    ],
    azerty: [
        ['²', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '°', '+', 'Backspace'],
        ['Tab', 'a', 'z', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', '^', '$', '*'],
        ['Caps', 'q', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'm', 'ù', 'Enter'],
        ['Shift', '<', 'w', 'x', 'c', 'v', 'b', 'n', ',', ';', ':', '!', 'Shift'],
        ['Ctrl', 'Win', 'Alt', ' ', 'Alt', 'Win', 'Menu', 'Ctrl']
    ],
    qwertz: [
        ['^', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'ß', '´', 'Backspace'],
        ['Tab', 'q', 'w', 'e', 'r', 't', 'z', 'u', 'i', 'o', 'p', 'ü', '+', '#'],
        ['Caps', 'a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'ö', 'ä', 'Enter'],
        ['Shift', '<', 'y', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '-', 'Shift'],
        ['Ctrl', 'Win', 'Alt', ' ', 'Alt', 'Win', 'Menu', 'Ctrl']
    ]
};

const FINGER_MAP = {
    'f-lp': ['`', '1', 'Tab', 'q', 'a', 'z', 'Caps', 'Shift', 'Ctrl', 'Win', '²', '<', '^'],
    'f-lr': ['2', 'w', 's', 'x'],
    'f-lm': ['3', 'e', 'd', 'c'],
    'f-li': ['4', '5', 'r', 't', 'f', 'g', 'v', 'b'],
    'f-thumb': [' ', 'Alt'],
    'f-ri': ['6', '7', 'y', 'u', 'h', 'j', 'n', 'm', 'z'],
    'f-rm': ['8', 'i', 'k', ','],
    'f-rr': ['9', 'o', 'l', '.'],
    'f-rp': ['0', '-', '=', 'Backspace', 'p', '[', ']', '\\', ';', "'", 'Enter', '/', 'Menu']
};

const LESSONS = {
    beginner: [
        { id: 'home-keys', title: 'Touches de base', description: 'Rangée centrale ASDF JKL;', icon: '🏠', level: 'Débutant', duration: '5 min', words: ['asdf', 'jkl;', 'asdf jkl;', 'asdf jkl;'], completion: 0 },
        { id: 'letters-a-f', title: 'Lettres A à F', description: 'Pratiquez les premières lettres', icon: '🔤', level: 'Débutant', duration: '5 min', words: ['a', 's', 'd', 'f', 'aa', 'ss', 'dd', 'ff', 'as', 'df'], completion: 0 }
    ],
    intermediate: [
        { id: 'top-row', title: 'Rangée supérieure', description: 'Touches QWERTYUIOP', icon: '🔝', level: 'Intermédiaire', duration: '8 min', words: ['qwerty', 'uiop', 'qaz', 'wsx', 'edc'], completion: 0 }
    ],
    advanced: [
        { id: 'symbols', title: 'Symboles spéciaux', description: 'Ponctuation et symboles', icon: '⌨️', level: 'Avancé', duration: '10 min', words: ['!@#', '$%^', '&*(', ')', '[{]}'], completion: 0 }
    ]
};

// ===== Utility Functions =====
const Utility = {
    generateWords: (mode, count = 50) => {
        if (mode === 'custom' && AppState.customText) {
            return AppState.customText.trim().split(/\s+/).slice(0, 100);
        }
        const wordSet = WORD_SETS[mode] || WORD_SETS.random;
        const words = [];
        for (let i = 0; i < count; i++) {
            words.push(wordSet[Math.floor(Math.random() * wordSet.length)]);
        }
        return words;
    },
    formatTime: (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    },
    calculateWPM: (correctWords, timeSeconds) => {
        if (timeSeconds === 0) return 0;
        return Math.round((correctWords / timeSeconds) * 60);
    },
    calculateAccuracy: (correct, total) => {
        if (total === 0) return 100;
        return Math.round((correct / total) * 100);
    },
    generateId: () => Date.now().toString(36) + Math.random().toString(36).substr(2),
    getTimestamp: () => new Date().toISOString(),
    saveState: () => {
        localStorage.setItem('theme', AppState.theme);
        localStorage.setItem('keyboardLayout', AppState.keyboardLayout);
        localStorage.setItem('keySoundEnabled', AppState.keySoundEnabled);
        localStorage.setItem('soundProfile', AppState.soundProfile);
        localStorage.setItem('particleEffectsEnabled', AppState.particleEffectsEnabled);
        localStorage.setItem('ghostModeEnabled', AppState.ghostModeEnabled);
        localStorage.setItem('ghostType', AppState.ghostType);
        localStorage.setItem('fingerGuideEnabled', AppState.fingerGuideEnabled);
        localStorage.setItem('testDuration', AppState.testDuration);
        localStorage.setItem('testMode', AppState.testMode);
        localStorage.setItem('typingSessions', JSON.stringify(AppState.sessions));
        localStorage.setItem('totalPracticedTime', AppState.totalPracticedTime);
        localStorage.setItem('lessonsProgress', JSON.stringify(AppState.lessonsProgress));
        localStorage.setItem('keyErrors', JSON.stringify(AppState.keyErrors));
        localStorage.setItem('keyTimes', JSON.stringify(AppState.keyTimes));
        localStorage.setItem('customText', AppState.customText);
        localStorage.setItem('typingHighScore', AppState.highScore);
        localStorage.setItem('userXP', AppState.xp);
        localStorage.setItem('userLevel', AppState.level);
        if (AppState.dailyGoalReached) localStorage.setItem('dailyGoalDate', new Date().toLocaleDateString());
    },
    updateSidebar: () => {
        document.getElementById('user-level').textContent = `Niv ${AppState.level}`;
        const nextLevelXP = AppState.level * 1000;
        const xpPercentage = (AppState.xp / nextLevelXP) * 100;
        document.getElementById('xp-bar').style.width = `${Math.min(100, xpPercentage)}%`;
        
        document.getElementById('avg-wpm').textContent = Math.round(
            (AppState.sessions.reduce((sum, s) => sum + s.wpm, 0) / Math.max(1, AppState.sessions.length)) || 0
        );
        document.getElementById('total-practiced').textContent = Math.floor(AppState.totalPracticedTime / 60);

        if (AppState.dailyGoalReached) {
            document.getElementById('user-level').style.color = '#10b981';
        }
    },
    playKeySound: () => {
        if (!AppState.keySoundEnabled) return;
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            if (AppState.soundProfile === 'clicky') {
                oscillator.type = 'square';
                oscillator.frequency.setValueAtTime(300 + Math.random() * 50, audioContext.currentTime);
                oscillator.frequency.exponentialRampToValueAtTime(50, audioContext.currentTime + 0.05);
                gainNode.gain.setValueAtTime(0.04, audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.05);
            } else if (AppState.soundProfile === 'thocky') {
                oscillator.type = 'sine';
                oscillator.frequency.setValueAtTime(80 + Math.random() * 10, audioContext.currentTime);
                oscillator.frequency.exponentialRampToValueAtTime(20, audioContext.currentTime + 0.08);
                gainNode.gain.setValueAtTime(0.08, audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.08);
            } else if (AppState.soundProfile === 'typewriter') {
                oscillator.type = 'triangle';
                oscillator.frequency.setValueAtTime(600 + Math.random() * 100, audioContext.currentTime);
                oscillator.frequency.exponentialRampToValueAtTime(100, audioContext.currentTime + 0.1);
                gainNode.gain.setValueAtTime(0.06, audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.1);
            } else {
                oscillator.type = 'sine';
                oscillator.frequency.setValueAtTime(600, audioContext.currentTime);
                gainNode.gain.setValueAtTime(0.03, audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.05);
            }

            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            oscillator.start();
            oscillator.stop(audioContext.currentTime + 0.1);
        } catch (e) {}
    },
    renderKeyboard: () => {
        const keyboard = document.querySelector('.keyboard');
        const layout = KEYBOARD_LAYOUTS[AppState.keyboardLayout] || KEYBOARD_LAYOUTS.qwerty;
        keyboard.innerHTML = '';
        layout.forEach((row) => {
            const rowDiv = document.createElement('div');
            rowDiv.className = 'key-row';
            row.forEach(key => {
                const keySpan = document.createElement('span');
                keySpan.className = 'key';
                keySpan.textContent = key === ' ' ? '' : key;
                if (key === 'Backspace') keySpan.classList.add('delete');
                if (key === 'Tab') keySpan.classList.add('tab');
                if (key === 'Caps') keySpan.classList.add('caps');
                if (key === 'Enter') keySpan.classList.add('enter');
                if (key === 'Shift') keySpan.classList.add('shift');
                if (key === 'Ctrl') keySpan.classList.add('ctrl');
                if (key === 'Win') keySpan.classList.add('win');
                if (key === 'Alt') keySpan.classList.add('alt');
                if (key === ' ') keySpan.classList.add('space');
                const avgTime = AppState.keyTimes[key.toLowerCase()];
                if (avgTime) {
                    if (avgTime > 400) keySpan.classList.add('intensity-high');
                    else if (avgTime > 250) keySpan.classList.add('intensity-med');
                    else keySpan.classList.add('intensity-low');
                }
                for (const [finger, keys] of Object.entries(FINGER_MAP)) {
                    if (keys.includes(key.toLowerCase()) || (key === ' ' && keys.includes(' '))) {
                        keySpan.classList.add(finger);
                        break;
                    }
                }
                rowDiv.appendChild(keySpan);
            });
            keyboard.appendChild(rowDiv);
        });
    },
    highlightKey: (key) => {
        const keyboardKeys = document.querySelectorAll('.key');
        const actualKey = key.toLowerCase();
        keyboardKeys.forEach(k => {
            const keyText = k.textContent.trim().toLowerCase();
            const isSpecial = (key === ' ' && k.classList.contains('space')) || 
                             (key === 'Backspace' && k.classList.contains('delete')) ||
                             (key === 'Tab' && k.classList.contains('tab')) ||
                             (key === 'Enter' && k.classList.contains('enter')) ||
                             (key === 'Shift' && k.classList.contains('shift')) ||
                             (key === 'Control' && k.classList.contains('ctrl')) ||
                             (key === 'Alt' && k.classList.contains('alt')) ||
                             (key === 'CapsLock' && k.classList.contains('caps'));
            if (keyText === actualKey || isSpecial) {
                k.classList.add('active');
                setTimeout(() => k.classList.remove('active'), 150);
            }
        });
    }
};

// ===== Particle System =====
const ParticleSystem = {
    canvas: null,
    ctx: null,
    particles: [],
    init: () => {
        ParticleSystem.canvas = document.getElementById('particles-canvas');
        if (!ParticleSystem.canvas) return;
        ParticleSystem.ctx = ParticleSystem.canvas.getContext('2d');
        window.addEventListener('resize', ParticleSystem.resize);
        ParticleSystem.resize();
        requestAnimationFrame(ParticleSystem.update);
    },
    resize: () => {
        const container = document.getElementById('game-container');
        if (!container) return;
        ParticleSystem.canvas.width = container.offsetWidth;
        ParticleSystem.canvas.height = container.offsetHeight;
    },
    spawn: (x, y, color) => {
        if (!AppState.particleEffectsEnabled) return;
        const count = 5 + Math.min(AppState.combo / 5, 15);
        for (let i = 0; i < count; i++) {
            ParticleSystem.particles.push({
                x: x, y: y,
                vx: (Math.random() - 0.5) * 10,
                vy: (Math.random() - 0.5) * 10,
                radius: Math.random() * 3 + 1,
                life: 1.0,
                decay: Math.random() * 0.05 + 0.02,
                color: color || '#6366f1'
            });
        }
    },
    update: () => {
        const ctx = ParticleSystem.ctx;
        if (!ctx) return;
        ctx.clearRect(0, 0, ParticleSystem.canvas.width, ParticleSystem.canvas.height);
        for (let i = ParticleSystem.particles.length - 1; i >= 0; i--) {
            const p = ParticleSystem.particles[i];
            p.x += p.vx; p.y += p.vy; p.life -= p.decay;
            if (p.life <= 0) { ParticleSystem.particles.splice(i, 1); continue; }
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            ctx.fillStyle = p.color + Math.floor(p.life * 255).toString(16).padStart(2, '0');
            ctx.fill();
        }
        requestAnimationFrame(ParticleSystem.update);
    }
};

// ===== Theme Manager =====
const ThemeManager = {
    apply: () => {
        const html = document.documentElement;
        html.removeAttribute('data-theme');
        if (AppState.theme === 'system') {
            if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
                html.setAttribute('data-theme', 'dark');
            }
        } else {
            html.setAttribute('data-theme', AppState.theme);
        }
    },
    init: () => {
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', ThemeManager.apply);
        ThemeManager.apply();
    }
};

// ===== Test Manager =====
const TestManager = {
    init: () => {
        document.getElementById('start-test').addEventListener('click', TestManager.startTest);
        document.getElementById('pause-test').addEventListener('click', TestManager.togglePause);
        const modal = document.getElementById('custom-text-modal');
        const importBtn = document.getElementById('import-text-btn');
        const closeBtns = document.querySelectorAll('.close-modal');
        const saveBtn = document.getElementById('save-custom-text');
        if (importBtn) importBtn.addEventListener('click', () => modal.classList.add('visible'));
        closeBtns.forEach(btn => btn.addEventListener('click', () => modal.classList.remove('visible')));
        if (saveBtn) {
            saveBtn.addEventListener('click', () => {
                AppState.customText = document.getElementById('custom-text-input').value;
                Utility.saveState();
                modal.classList.remove('visible');
            });
        }
        document.getElementById('typing-input').addEventListener('input', (e) => {
            if (!AppState.isTesting || AppState.isPaused) return;
            const value = e.target.value;
            if (value.endsWith(' ')) {
                TestManager.completeWord(value.trim());
                e.target.value = '';
            } else {
                TestManager.handleInput(value);
            }
        });
        document.getElementById('typing-input').addEventListener('keydown', (e) => {
            if (AppState.isPaused) { e.preventDefault(); return; }
            Utility.highlightKey(e.key);
            Utility.playKeySound();
            const now = Date.now();
            if (AppState.lastKeyPressTime) {
                const reactionTime = now - AppState.lastKeyPressTime;
                const key = e.key.toLowerCase();
                if (key.length === 1) {
                    const oldAvg = AppState.keyTimes[key] || 300;
                    AppState.keyTimes[key] = Math.round((oldAvg * 0.8) + (reactionTime * 0.2));
                }
            }
            AppState.lastKeyPressTime = now;
        });
        document.getElementById('test-duration').addEventListener('change', (e) => {
            AppState.testDuration = parseInt(e.target.value);
            Utility.saveState();
        });
        document.getElementById('test-mode').addEventListener('change', (e) => {
            AppState.testMode = e.target.value;
            if (AppState.testMode === 'custom') {
                document.getElementById('import-text-btn').style.display = 'inline-flex';
            } else {
                document.getElementById('import-text-btn').style.display = 'none';
            }
            Utility.saveState();
        });
        ParticleSystem.init();
    },
    togglePause: () => {
        if (!AppState.isTesting) return;
        AppState.isPaused = !AppState.isPaused;
        const pauseBtn = document.getElementById('pause-test');
        const overlay = document.getElementById('pause-overlay');
        const input = document.getElementById('typing-input');
        if (AppState.isPaused) {
            clearInterval(AppState.timer);
            pauseBtn.innerHTML = '<span class="btn-icon">▶</span> Reprendre';
            overlay.classList.add('visible');
            input.blur();
        } else {
            overlay.classList.remove('visible');
            pauseBtn.innerHTML = '<span class="btn-icon">⏸</span> Pause';
            input.focus();
            AppState.timer = setInterval(() => {
                AppState.timeLeft--;
                document.getElementById('result-time').textContent = `${AppState.timeLeft}s`;
                if (AppState.timeLeft <= 0) TestManager.endTest();
                TestManager.updateGhost();
            }, 1000);
        }
    },
    startTest: () => {
        if (AppState.isTesting) { TestManager.endTest(); return; }
        AppState.isTesting = true;
        AppState.isPaused = false;
        AppState.currentWordIndex = 0;
        AppState.correctWords = 0;
        AppState.incorrectWords = 0;
        AppState.errors = 0;
        AppState.combo = 0;
        AppState.maxCombo = 0;
        if (!AppState.isMultiplayer || AppState.words.length === 0) {
            AppState.words = Utility.generateWords(AppState.testMode, 100);
        }
        AppState.testStartTime = Date.now();
        AppState.timeLeft = AppState.testDuration;
        AppState.lastKeyPressTime = null;
        document.getElementById('start-test').innerHTML = '<span class="btn-icon">&#9632;</span> Arrêter';
        document.getElementById('pause-test').style.display = 'inline-flex';
        document.getElementById('pause-test').innerHTML = '<span class="btn-icon">⏸</span> Pause';
        document.getElementById('pause-overlay').classList.remove('visible');
        document.getElementById('typing-input').value = '';
        document.getElementById('combo-counter').textContent = '0';
        TestManager.renderWords();
        AppState.timer = setInterval(() => {
            AppState.timeLeft--;
            document.getElementById('result-time').textContent = `${AppState.timeLeft}s`;
            if (AppState.timeLeft <= 0) TestManager.endTest();
            TestManager.updateGhost();
        }, 1000);
        document.getElementById('typing-input').focus();
    },
    handleInput: (value) => {
        const currentWord = AppState.words[AppState.currentWordIndex];
        const wordElements = document.querySelectorAll('.word');
        const currentWordElement = wordElements[AppState.currentWordIndex];
        if (!currentWord || !currentWordElement) return;
        TestManager.updateHands(currentWord[value.length] || ' ');
        const charElements = currentWordElement.querySelectorAll('.char');
        for (let i = 0; i < charElements.length; i++) {
            const charSpan = charElements[i];
            const typedChar = value[i];
            charSpan.classList.remove('current');
            if (typedChar === undefined) {
                charSpan.classList.remove('correct', 'incorrect');
                if (i === value.length) charSpan.classList.add('current');
            } else if (typedChar === currentWord[i]) {
                if (!charSpan.classList.contains('correct')) {
                    const rect = charSpan.getBoundingClientRect();
                    const containerRect = document.getElementById('game-container').getBoundingClientRect();
                    ParticleSystem.spawn(rect.left - containerRect.left + 5, rect.top - containerRect.top + 10, '#10b981');
                }
                charSpan.classList.add('correct');
                charSpan.classList.remove('incorrect');
            } else {
                if (!charSpan.classList.contains('incorrect')) {
                    AppState.errors++;
                    AppState.combo = 0;
                    document.getElementById('combo-counter').textContent = '0';
                    const key = currentWord[i];
                    AppState.keyErrors[key] = (AppState.keyErrors[key] || 0) + 1;
                    if (AppState.testMode === 'sudden_death') {
                        charSpan.classList.add('incorrect');
                        setTimeout(() => { alert("Mort Subite ! Vous avez fait une erreur."); TestManager.endTest(); }, 50);
                        return;
                    }
                }
                charSpan.classList.add('incorrect');
                charSpan.classList.remove('correct');
            }
        }
        TestManager.updateResults();
    },
    completeWord: (typedWord) => {
        const currentWord = AppState.words[AppState.currentWordIndex];
        const wordElements = document.querySelectorAll('.word');
        const currentWordElement = wordElements[AppState.currentWordIndex];
        if (typedWord === currentWord) {
            AppState.correctWords++; AppState.combo++;
            AppState.maxCombo = Math.max(AppState.maxCombo, AppState.combo);
            currentWordElement.classList.add('correct');
            const comboEl = document.getElementById('combo-counter');
            comboEl.textContent = AppState.combo;
            comboEl.classList.add('pop');
            setTimeout(() => comboEl.classList.remove('pop'), 100);
        } else {
            AppState.incorrectWords++; AppState.combo = 0;
            document.getElementById('combo-counter').textContent = '0';
            currentWordElement.classList.add('incorrect');
        }
        currentWordElement.classList.remove('current');
        AppState.currentWordIndex++;
        if (AppState.currentWordIndex < wordElements.length) {
            const nextWord = wordElements[AppState.currentWordIndex];
            nextWord.classList.add('current');
            const container = document.getElementById('words-container');
            const wordTop = nextWord.offsetTop;
            container.scrollTop = wordTop - 60;
        } else { TestManager.endTest(); }
        if (AppState.isMultiplayer && AppState.conn) {
            const myProgress = (AppState.currentWordIndex / AppState.words.length) * 100;
            document.getElementById('my-duel-progress').style.width = `${myProgress}%`;
            document.getElementById('my-duel-wpm').textContent = `${document.getElementById('result-wpm').textContent} WPM`;
        }
        TestManager.updateResults();
    },
    renderWords: () => {
        const wordsContainer = document.getElementById('words-container');
        wordsContainer.innerHTML = '<div class="ghost-cursor" id="ghost-cursor"><div class="ghost-label">RECORD</div></div>';
        AppState.words.forEach((word, index) => {
            const wordSpan = document.createElement('span');
            wordSpan.className = 'word' + (index === 0 ? ' current' : '');
            word.split('').forEach(char => {
                const charSpan = document.createElement('span');
                charSpan.className = 'char';
                charSpan.textContent = char;
                wordSpan.appendChild(charSpan);
            });
            wordsContainer.appendChild(wordSpan);
        });
        wordsContainer.scrollTop = 0;
    },
    updateGhost: () => {
        if (!AppState.ghostModeEnabled) { document.getElementById('ghost-cursor').style.display = 'none'; return; }
        const ghost = document.getElementById('ghost-cursor');
        const label = ghost.querySelector('.ghost-label');
        ghost.style.display = 'block';
        let targetWPM = AppState.highScore;
        label.textContent = "RECORD";
        if (AppState.ghostType !== 'record') { targetWPM = parseInt(AppState.ghostType); label.textContent = `BOT ${targetWPM}`; }
        if (targetWPM === 0) { ghost.style.display = 'none'; return; }
        const timeElapsed = (Date.now() - AppState.testStartTime) / 1000;
        const ghostWords = (targetWPM / 60) * timeElapsed;
        const wordElements = document.querySelectorAll('.word');
        const targetWordIndex = Math.floor(ghostWords);
        const targetWord = wordElements[Math.min(targetWordIndex, wordElements.length - 1)];
        if (targetWord) { ghost.style.left = targetWord.offsetLeft + 'px'; ghost.style.top = targetWord.offsetTop + 'px'; }
    },
    updateHands: (char) => {
        document.querySelectorAll('.finger').forEach(f => f.classList.remove('active'));
        if (!AppState.fingerGuideEnabled) return;
        const keyboardKeys = document.querySelectorAll('.key');
        let targetKeyEl = null;
        keyboardKeys.forEach(k => {
            const keyText = k.textContent.trim().toLowerCase();
            if (keyText === char.toLowerCase() || (char === ' ' && k.classList.contains('space'))) targetKeyEl = k;
        });
        if (targetKeyEl) {
            const fingerClass = Array.from(targetKeyEl.classList).find(c => c.startsWith('f-'));
            if (fingerClass) {
                const fingerEl = document.querySelector(`.finger[data-finger="${fingerClass}"]`);
                const handEl = fingerEl.closest('.hand');
                const keyboardEl = document.querySelector('.keyboard');
                if (fingerEl && handEl && keyboardEl) {
                    fingerEl.classList.add('active');
                    const keyRect = targetKeyEl.getBoundingClientRect();
                    const keyboardRect = keyboardEl.getBoundingClientRect();
                    const relativeX = keyRect.left - keyboardRect.left + (keyRect.width / 2);
                    const relativeY = keyRect.top - keyboardRect.top + (keyRect.height / 2);
                    const fingerRect = fingerEl.getBoundingClientRect();
                    const handRect = handEl.getBoundingClientRect();
                    const fingerOffsetX = fingerRect.left - handRect.left + (fingerRect.width / 2);
                    const finalX = relativeX - fingerOffsetX;
                    const finalY = relativeY - 120;
                    handEl.style.transform = `translate(${finalX}px, ${finalY}px)`;
                }
            }
        }
    },
    updateResults: () => {
        const timeElapsed = (Date.now() - AppState.testStartTime) / 1000;
        const wpm = Utility.calculateWPM(AppState.correctWords, timeElapsed);
        const accuracy = Utility.calculateAccuracy(AppState.correctWords, AppState.correctWords + AppState.incorrectWords);
        document.getElementById('result-wpm').textContent = wpm;
        document.getElementById('result-accuracy').textContent = `${accuracy}%`;
        document.getElementById('result-time').textContent = `${Math.round(timeElapsed)}s`;
        document.getElementById('result-highscore').textContent = Math.max(wpm, AppState.highScore);
        if (AppState.isMultiplayer && AppState.conn) {
            MultiplayerManager.sendData({ type: 'progress', wpm: wpm, correct: AppState.correctWords, total: AppState.words.length });
        }
    },
    endTest: () => {
        if (!AppState.isTesting) return;
        clearInterval(AppState.timer);
        AppState.isTesting = false;
        AppState.testEndTime = Date.now();
        const timeElapsed = (AppState.testEndTime - AppState.testStartTime) / 1000;
        const wpm = Utility.calculateWPM(AppState.correctWords, timeElapsed);
        const accuracy = Utility.calculateAccuracy(AppState.correctWords, AppState.correctWords + AppState.incorrectWords);
        if (AppState.isMultiplayer && AppState.conn) {
            MultiplayerManager.sendData({ type: 'game_over', wpm: wpm, accuracy: accuracy });
            setTimeout(() => {
                const msg = wpm > AppState.opponentWPM ? `🏆 GAGNÉ ! (${wpm} vs ${AppState.opponentWPM} WPM)` : `❌ PERDU... (${wpm} vs ${AppState.opponentWPM} WPM)`;
                alert(msg);
                document.getElementById('duel-active-game').style.display = 'none';
                document.querySelector('.test-controls').style.display = 'flex';
                AppState.isMultiplayer = false;
            }, 1000);
        }
        if (wpm >= AppState.dailyGoal && !AppState.dailyGoalReached) {
            AppState.dailyGoalReached = true; AppState.xp += 500;
            alert("Félicitations ! Défi quotidien réussi : 500 XP bonus !");
        }
        if (wpm > AppState.highScore) AppState.highScore = wpm;
        const xpGained = Math.round((wpm * accuracy / 100) * (timeElapsed / 10));
        AppState.xp += xpGained;
        const nextLevelXP = AppState.level * 1000;
        if (AppState.xp >= nextLevelXP) { AppState.level++; AppState.xp -= nextLevelXP; }
        AppState.sessions.unshift({ id: Utility.generateId(), timestamp: Utility.getTimestamp(), wpm, accuracy, duration: Math.round(timeElapsed) });
        AppState.totalPracticedTime += Math.floor(timeElapsed / 60);
        Utility.saveState(); Utility.renderKeyboard();
        document.getElementById('start-test').innerHTML = '<span class="btn-icon">&#9658;</span> Commencer';
        StatsManager.renderSessions(); StatsManager.renderCharts(); AIManager.updateUI(); Utility.updateSidebar();
    }
};

// ===== Multiplayer Manager =====
const MultiplayerManager = {
    init: () => {
        document.getElementById('create-room').addEventListener('click', MultiplayerManager.createRoom);
        document.getElementById('join-room').addEventListener('click', MultiplayerManager.joinRoom);
        document.getElementById('copy-peer-id').addEventListener('click', MultiplayerManager.copyPeerId);
        document.getElementById('duel-start-game').addEventListener('click', MultiplayerManager.requestStart);
        MultiplayerManager.setupPeer();
    },
    setupPeer: () => {
        if (AppState.peer) return;
        const statusEl = document.getElementById('duel-connection-status');
        statusEl.innerHTML = '<span class="status-dot" style="background: orange"></span> Connexion...';
        const peer = new Peer();
        AppState.peer = peer;
        peer.on('open', (id) => {
            document.getElementById('my-peer-id').textContent = id;
            statusEl.innerHTML = '<span class="status-dot connected"></span> Connecté au serveur';
        });
        peer.on('connection', (conn) => {
            if (AppState.conn) { conn.close(); return; }
            MultiplayerManager.handleConnection(conn);
        });
        peer.on('error', (err) => {
            let errorMsg = "Erreur de connexion";
            if (err.type === 'peer-unavailable') errorMsg = "Adversaire introuvable (ID incorrect)";
            else if (err.type === 'network') errorMsg = "Erreur réseau (vérifiez internet)";
            else if (err.type === 'server-error') errorMsg = "Serveur indisponible";
            statusEl.innerHTML = `<span class="status-dot" style="background: var(--error)"></span> ${errorMsg}`;
            document.getElementById('create-room').disabled = false;
            document.getElementById('create-room').textContent = "Attendre un adversaire";
        });
    },
    createRoom: () => {
        if (!AppState.peer || AppState.peer.destroyed) { AppState.peer = null; MultiplayerManager.setupPeer(); }
        document.getElementById('duel-info-msg').textContent = "Partagez votre code et attendez...";
        document.getElementById('create-room').disabled = true;
        document.getElementById('create-room').textContent = "Attente...";
    },
    joinRoom: () => {
        let targetId = document.getElementById('join-peer-id').value.trim();
        targetId = targetId.replace(/[^a-zA-Z0-9-]/g, ''); 
        if (!targetId) { alert("Veuillez entrer le code de votre ami."); return; }
        if (!AppState.peer) { MultiplayerManager.setupPeer(); setTimeout(() => MultiplayerManager.joinRoom(), 1000); return; }
        document.getElementById('duel-info-msg').textContent = "Connexion à l'adversaire...";
        const conn = AppState.peer.connect(targetId);
        MultiplayerManager.handleConnection(conn);
    },
    handleConnection: (conn) => {
        AppState.conn = conn; AppState.isMultiplayer = true;
        conn.on('open', () => {
            document.querySelector('.duel-setup-container').style.display = 'none';
            document.getElementById('duel-game-lobby').style.display = 'block';
            document.getElementById('duel-info-msg').textContent = "Connecté ! En attente du lancement...";
            AppState.isHost = AppState.peer.id < conn.peer;
            MultiplayerManager.sendData({ type: 'handshake', name: 'Joueur ' + Math.floor(Math.random() * 100), isHost: AppState.isHost });
        });
        conn.on('data', (data) => MultiplayerManager.onData(data));
        conn.on('close', () => { alert("L'adversaire s'est déconnecté."); location.reload(); });
    },
    sendData: (data) => { if (AppState.conn && AppState.conn.open) AppState.conn.send(data); },
    onData: (data) => {
        switch (data.type) {
            case 'handshake':
                document.getElementById('opponent-name').textContent = data.name || "Adversaire";
                if (AppState.isHost) {
                    document.getElementById('duel-start-game').style.display = 'inline-block';
                    document.getElementById('duel-info-msg').textContent = "Prêt pour le duel !";
                }
                break;
            case 'start_countdown': MultiplayerManager.startCountdown(data.words, data.duration); break;
            case 'progress':
                const progress = (data.correct / data.total) * 100;
                document.getElementById('opponent-duel-progress').style.width = `${progress}%`;
                document.getElementById('opponent-duel-wpm').textContent = `${data.wpm} WPM`;
                break;
            case 'game_over': AppState.opponentWPM = data.wpm; break;
        }
    },
    requestStart: () => {
        if (!AppState.isHost) return;
        const words = Utility.generateWords('random', 100);
        const duration = AppState.testDuration;
        MultiplayerManager.sendData({ type: 'start_countdown', words: words, duration: duration });
        MultiplayerManager.startCountdown(words, duration);
    },
    startCountdown: (words, duration) => {
        document.getElementById('duel-game-lobby').style.display = 'none';
        document.getElementById('duel-active-game').style.display = 'block';
        const countdownEl = document.getElementById('duel-countdown');
        let count = 3;
        const timer = setInterval(() => {
            countdownEl.textContent = count > 0 ? count : "GO!";
            if (count === 0) {
                clearInterval(timer);
                setTimeout(() => { countdownEl.textContent = ""; MultiplayerManager.startGame(words, duration); }, 500);
            }
            count--;
        }, 1000);
    },
    startGame: (words, duration) => {
        AppState.words = words; AppState.testDuration = duration; AppState.isMultiplayer = true;
        Navigation.switchSection('test'); TestManager.startTest();
        document.getElementById('my-duel-progress').style.width = '0%';
        document.getElementById('opponent-duel-progress').style.width = '0%';
        document.querySelector('.test-controls').style.display = 'none';
    },
    copyPeerId: () => {
        const id = document.getElementById('my-peer-id').textContent;
        navigator.clipboard.writeText(id).then(() => {
            const btn = document.getElementById('copy-peer-id');
            const originalText = btn.textContent;
            btn.textContent = "Copié !";
            setTimeout(() => btn.textContent = originalText, 2000);
        });
    }
};

// ===== AI Manager =====
const AIManager = {
    init: () => {
        document.getElementById('start-ai-practice').addEventListener('click', AIManager.startPractice);
        AIManager.updateUI();
    },
    updateUI: () => {
        const container = document.getElementById('key-errors-display');
        container.innerHTML = '';
        const sortedErrors = Object.entries(AppState.keyErrors).sort((a, b) => b[1] - a[1]).slice(0, 5);
        if (sortedErrors.length === 0) {
            container.innerHTML = '<p class="text-muted">Pas encore d\'erreurs analysées.</p>'; return;
        }
        sortedErrors.forEach(([key, count]) => {
            const badge = document.createElement('div'); badge.className = 'key-error-badge';
            badge.innerHTML = `<span class="key-error-key">${key === ' ' ? 'Espace' : key}</span> <span class="key-error-count">${count} erreurs</span>`;
            container.appendChild(badge);
        });
    },
    startPractice: () => {
        const sortedErrors = Object.entries(AppState.keyErrors).sort((a, b) => b[1] - a[1]).slice(0, 5);
        if (sortedErrors.length === 0) return;
        const weakKeys = sortedErrors.map(e => e[0]);
        const practiceWords = [];
        for (let i = 0; i < 40; i++) {
            let word = ""; const length = 3 + Math.floor(Math.random() * 4);
            for (let j = 0; j < length; j++) word += weakKeys[Math.floor(Math.random() * weakKeys.length)];
            practiceWords.push(word);
        }
        AppState.words = practiceWords; AppState.testMode = 'custom';
        TestManager.startTest(); Navigation.switchSection('test');
    }
};

// ===== Lessons Manager =====
const LessonsManager = {
    init: () => {
        document.querySelectorAll('.filter-btn[data-level]').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active'); LessonsManager.renderLessons(btn.dataset.level);
            });
        });
        LessonsManager.renderLessons('beginner');
    },
    renderLessons: (level) => {
        const lessonsGrid = document.getElementById('lessons-grid');
        const lessons = LESSONS[level] || [];
        lessonsGrid.innerHTML = '';
        lessons.forEach(lesson => {
            const progress = AppState.lessonsProgress[lesson.id] || 0;
            const card = document.createElement('div'); card.className = 'lesson-card';
            card.innerHTML = `<h3>${lesson.title}</h3><p class="text-muted">${lesson.description}</p><div class="lesson-progress"><div class="lesson-progress-bar" style="width: ${progress}%"></div></div><button class="btn btn-primary" onclick="LessonsManager.startLesson('${lesson.id}')">Commencer</button>`;
            lessonsGrid.appendChild(card);
        });
    },
    startLesson: (lessonId) => {
        const lesson = Object.values(LESSONS).flat().find(l => l.id === lessonId);
        if (!lesson) return;
        AppState.words = lesson.words; AppState.currentLessonId = lessonId;
        TestManager.startTest(); Navigation.switchSection('test');
    }
};

// ===== Stats Manager =====
const StatsManager = {
    init: () => { StatsManager.renderSessions(); StatsManager.renderCharts(); window.addEventListener('resize', StatsManager.renderCharts); },
    renderSessions: () => {
        const list = document.getElementById('sessions-list'); list.innerHTML = '';
        AppState.sessions.slice(0, 5).forEach(s => {
            const div = document.createElement('div'); div.className = 'session-item';
            div.innerHTML = `<span>${new Date(s.timestamp).toLocaleDateString()}</span><span>${s.wpm} WPM</span>`;
            list.appendChild(div);
        });
    },
    renderCharts: () => {
        const canvas = document.getElementById('wpm-trend-canvas'); if (!canvas) return;
        const ctx = canvas.getContext('2d'); const container = canvas.parentElement;
        canvas.width = container.offsetWidth; canvas.height = container.offsetHeight;
        const recent = AppState.sessions.slice(0, 15).reverse(); if (recent.length === 0) return;
        const maxWPM = Math.max(...recent.map(s => s.wpm), 60);
        const padding = 20; const width = canvas.width - padding * 2; const height = canvas.height - padding * 2;
        const stepX = recent.length > 1 ? width / (recent.length - 1) : 0;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.beginPath(); ctx.strokeStyle = '#a855f7'; ctx.lineWidth = 3;
        recent.forEach((s, i) => {
            const x = padding + i * stepX; const y = padding + height - ((s.wpm / maxWPM) * height);
            if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        });
        ctx.stroke();
        ctx.fillStyle = '#6366f1';
        recent.forEach((s, i) => {
            const x = padding + i * stepX; const y = padding + height - ((s.wpm / maxWPM) * height);
            ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        });
    }
};

// ===== Navigation =====
const Navigation = {
    init: () => {
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault(); Navigation.switchSection(item.dataset.section);
                if(item.dataset.section === 'stats') setTimeout(StatsManager.renderCharts, 50);
            });
        });
    },
    switchSection: (section) => {
        document.querySelectorAll('.nav-item').forEach(i => i.classList.toggle('active', i.dataset.section === section));
        document.querySelectorAll('.section').forEach(s => s.classList.toggle('active', s.id === section));
    }
};

// ===== Settings Manager =====
const SettingsManager = {
    init: () => {
        document.querySelectorAll('input[name="theme"]').forEach(r => {
            r.addEventListener('change', (e) => { AppState.theme = e.target.value; ThemeManager.apply(); Utility.saveState(); });
        });
        document.getElementById('key-sound').addEventListener('change', (e) => { AppState.keySoundEnabled = e.target.checked; Utility.saveState(); });
        document.getElementById('particle-effects').addEventListener('change', (e) => { AppState.particleEffectsEnabled = e.target.checked; Utility.saveState(); });
        document.getElementById('ghost-mode').addEventListener('change', (e) => { AppState.ghostModeEnabled = e.target.checked; Utility.saveState(); });
        document.getElementById('ghost-type').addEventListener('change', (e) => { AppState.ghostType = e.target.value; Utility.saveState(); });
        document.getElementById('sound-profile').addEventListener('change', (e) => { AppState.soundProfile = e.target.value; Utility.saveState(); });
        document.getElementById('keyboard-layout').addEventListener('change', (e) => {
            AppState.keyboardLayout = e.target.value; Utility.renderKeyboard(); Utility.saveState();
        });
        document.getElementById('finger-guide').addEventListener('change', (e) => { 
            AppState.fingerGuideEnabled = e.target.checked; 
            const kb = document.getElementById('keyboard-overlay');
            if(AppState.fingerGuideEnabled) kb.classList.add('finger-guide-enabled', 'visible');
            else kb.classList.remove('finger-guide-enabled', 'visible');
            Utility.saveState(); 
        });
        document.getElementById('key-sound').checked = AppState.keySoundEnabled;
        document.getElementById('particle-effects').checked = AppState.particleEffectsEnabled;
        document.getElementById('ghost-mode').checked = AppState.ghostModeEnabled;
        document.getElementById('ghost-type').value = AppState.ghostType;
        document.getElementById('sound-profile').value = AppState.soundProfile;
        document.getElementById('finger-guide').checked = AppState.fingerGuideEnabled;
        document.getElementById('keyboard-layout').value = AppState.keyboardLayout;
        const kb = document.getElementById('keyboard-overlay');
        if(AppState.fingerGuideEnabled) kb.classList.add('finger-guide-enabled', 'visible');
    }
};

// ===== Init =====
const init = () => {
    ThemeManager.init();
    Utility.renderKeyboard();
    TestManager.init();
    MultiplayerManager.init();
    LessonsManager.init();
    StatsManager.init();
    SettingsManager.init();
    Navigation.init();
    AIManager.init();
    Utility.updateSidebar();
};

document.addEventListener('DOMContentLoaded', init);
window.LessonsManager = LessonsManager;
