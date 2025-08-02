class PomodoroTimer {
    constructor() {
        this.timeLeft = 25 * 60; // 25 minutes en secondes
        this.isRunning = false;
        this.interval = null;
        this.currentMode = 'work';
        this.sessionsCompleted = 0;
        this.totalTimeSpent = 0;
        
        // Durées par défaut
        this.durations = {
            work: 25,
            shortBreak: 5,
            longBreak: 15
        };
        
        // Charger les durées sauvegardées
        this.loadDurations();
        
        // Éléments DOM
        this.timeDisplay = document.getElementById('time');
        this.phaseIndicator = document.getElementById('phase-indicator');
        this.headerIcon = document.getElementById('header-icon');
        this.startBtn = document.getElementById('start-btn');
        this.pauseBtn = document.getElementById('pause-btn');
        this.resetBtn = document.getElementById('reset-btn');
        this.sessionsCompletedDisplay = document.getElementById('sessions-completed');
        this.totalTimeDisplay = document.getElementById('total-time');
        
        // Éléments de personnalisation
        this.customizeBtn = document.getElementById('customize-btn');
        this.customizationPanel = document.getElementById('customization-panel');
        this.workDurationInput = document.getElementById('work-duration');
        this.shortBreakDurationInput = document.getElementById('short-break-duration');
        this.longBreakDurationInput = document.getElementById('long-break-duration');
        this.saveDurationsBtn = document.getElementById('save-durations');
        this.resetDurationsBtn = document.getElementById('reset-durations');
        
        this.initializeEventListeners();
        this.updateDisplay();
        this.updateModeButtons();
        this.updateHeaderIcon();
    }
    
    loadDurations() {
        const savedDurations = localStorage.getItem('pomodoroDurations');
        if (savedDurations) {
            this.durations = { ...this.durations, ...JSON.parse(savedDurations) };
        }
    }
    
    saveDurations() {
        localStorage.setItem('pomodoroDurations', JSON.stringify(this.durations));
    }
    
    initializeEventListeners() {
        // Boutons de contrôle
        this.startBtn.addEventListener('click', () => this.start());
        this.pauseBtn.addEventListener('click', () => this.pause());
        this.resetBtn.addEventListener('click', () => this.reset());
        
        // Boutons de mode
        document.querySelectorAll('.mode-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.switchMode(e.target);
            });
        });
        
        // Événements de personnalisation
        this.customizeBtn.addEventListener('click', () => this.toggleCustomization());
        this.saveDurationsBtn.addEventListener('click', () => this.saveCustomDurations());
        this.resetDurationsBtn.addEventListener('click', () => this.resetDurations());
        
        // Initialiser les valeurs des champs de personnalisation
        this.updateCustomizationInputs();
        
        // Initialiser les couleurs du timer
        this.updateTimerColors();
    }
    
    toggleCustomization() {
        const isVisible = this.customizationPanel.classList.contains('show');
        if (isVisible) {
            this.customizationPanel.classList.remove('show');
            this.customizeBtn.innerHTML = '<span class="customize-icon">⚙️</span>Personnaliser';
        } else {
            this.customizationPanel.classList.add('show');
            this.customizeBtn.innerHTML = '<span class="customize-icon">✕</span>Fermer';
            this.updateCustomizationInputs();
        }
    }
    
    updateCustomizationInputs() {
        this.workDurationInput.value = this.durations.work;
        this.shortBreakDurationInput.value = this.durations.shortBreak;
        this.longBreakDurationInput.value = this.durations.longBreak;
    }
    
    saveCustomDurations() {
        const newWorkDuration = parseInt(this.workDurationInput.value);
        const newShortBreakDuration = parseInt(this.shortBreakDurationInput.value);
        const newLongBreakDuration = parseInt(this.longBreakDurationInput.value);
        
        // Validation des valeurs
        if (newWorkDuration < 1 || newWorkDuration > 120) {
            alert('La durée de travail doit être entre 1 et 120 minutes.');
            return;
        }
        if (newShortBreakDuration < 1 || newShortBreakDuration > 60) {
            alert('La durée de pause courte doit être entre 1 et 60 minutes.');
            return;
        }
        if (newLongBreakDuration < 1 || newLongBreakDuration > 120) {
            alert('La durée de pause longue doit être entre 1 et 120 minutes.');
            return;
        }
        
        // Mettre à jour les durées
        this.durations.work = newWorkDuration;
        this.durations.shortBreak = newShortBreakDuration;
        this.durations.longBreak = newLongBreakDuration;
        
        // Sauvegarder
        this.saveDurations();
        
        // Mettre à jour l'interface
        this.updateModeButtons();
        this.reset();
        
        // Fermer le panneau
        this.toggleCustomization();
        
        // Feedback visuel
        this.showSaveFeedback();
    }
    
    resetDurations() {
        this.durations = {
            work: 25,
            shortBreak: 5,
            longBreak: 15
        };
        
        this.saveDurations();
        this.updateCustomizationInputs();
        this.updateModeButtons();
        this.reset();
        
        // Feedback visuel
        this.showResetFeedback();
    }
    
    showSaveFeedback() {
        const originalText = this.saveDurationsBtn.textContent;
        this.saveDurationsBtn.textContent = 'Sauvegardé !';
        this.saveDurationsBtn.style.background = '#28a745';
        
        setTimeout(() => {
            this.saveDurationsBtn.textContent = originalText;
            this.saveDurationsBtn.style.background = '';
        }, 2000);
    }
    
    showResetFeedback() {
        const originalText = this.resetDurationsBtn.textContent;
        this.resetDurationsBtn.textContent = 'Réinitialisé !';
        this.resetDurationsBtn.style.background = '#ffc107';
        
        setTimeout(() => {
            this.resetDurationsBtn.textContent = originalText;
            this.resetDurationsBtn.style.background = '';
        }, 2000);
    }
    
    updateModeButtons() {
        const workBtn = document.querySelector('[data-mode="work"]');
        const shortBreakBtn = document.querySelector('[data-mode="short-break"]');
        const longBreakBtn = document.querySelector('[data-mode="long-break"]');
        
        workBtn.dataset.time = this.durations.work;
        workBtn.textContent = `Travail (${this.durations.work}min)`;
        
        shortBreakBtn.dataset.time = this.durations.shortBreak;
        shortBreakBtn.textContent = `Pause courte (${this.durations.shortBreak}min)`;
        
        longBreakBtn.dataset.time = this.durations.longBreak;
        longBreakBtn.textContent = `Pause longue (${this.durations.longBreak}min)`;
        
        // Mettre à jour le temps actuel si on est en mode travail
        if (this.currentMode === 'work') {
            this.timeLeft = this.durations.work * 60;
            this.updateDisplay();
        }
    }
    
    start() {
        if (!this.isRunning) {
            this.isRunning = true;
            this.startBtn.disabled = true;
            this.pauseBtn.disabled = false;
            
            // Ajouter la classe pour l'animation
            document.querySelector('.timer-display').classList.add('timer-running');
            
            this.interval = setInterval(() => {
                this.timeLeft--;
                this.updateDisplay();
                
                if (this.timeLeft <= 0) {
                    this.completeSession();
                }
            }, 1000);
        }
    }
    
    pause() {
        if (this.isRunning) {
            this.isRunning = false;
            this.startBtn.disabled = false;
            this.pauseBtn.disabled = true;
            
            // Retirer la classe d'animation
            document.querySelector('.timer-display').classList.remove('timer-running');
            
            clearInterval(this.interval);
            this.interval = null;
        }
    }
    
    reset() {
        this.pause();
        this.timeLeft = this.getCurrentModeTime() * 60;
        this.updateDisplay();
    }
    
    switchMode(button) {
        // Retirer la classe active de tous les boutons
        document.querySelectorAll('.mode-btn').forEach(btn => btn.classList.remove('active'));
        
        // Ajouter la classe active au bouton cliqué
        button.classList.add('active');
        
        // Mettre à jour le mode et le temps
        this.currentMode = button.dataset.mode;
        this.timeLeft = parseInt(button.dataset.time) * 60;
        
        // Mettre à jour l'indicateur de phase
        this.updatePhaseIndicator();
        
        // Mettre à jour l'affichage
        this.updateDisplay();
        
        // Arrêter le timer si il tourne
        if (this.isRunning) {
            this.pause();
        }
    }
    
    getCurrentModeTime() {
        const activeBtn = document.querySelector('.mode-btn.active');
        return parseInt(activeBtn.dataset.time);
    }
    
    updatePhaseIndicator() {
        const phaseTexts = {
            'work': 'Travail',
            'short-break': 'Pause courte',
            'long-break': 'Pause longue'
        };
        this.phaseIndicator.textContent = phaseTexts[this.currentMode];
        
        // Mettre à jour l'icône du header
        this.updateHeaderIcon();
        
        // Mettre à jour les couleurs selon le mode
        this.updateTimerColors();
    }
    
    updateHeaderIcon() {
        const iconMap = {
            'work': '⚡',
            'short-break': '⏸',
            'long-break': '☕'
        };
        
        if (this.headerIcon) {
            this.headerIcon.textContent = iconMap[this.currentMode];
        }
    }
    
    updateTimerColors() {
        const timerDisplay = document.querySelector('.timer-display');
        
        // Retirer toutes les classes de mode
        timerDisplay.classList.remove('mode-work', 'mode-short-break', 'mode-long-break');
        
        // Ajouter la classe correspondante au mode actuel
        timerDisplay.classList.add(`mode-${this.currentMode}`);
    }
    
    updateDisplay() {
        const minutes = Math.floor(this.timeLeft / 60);
        const seconds = this.timeLeft % 60;
        this.timeDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
    
    completeSession() {
        this.pause();
        
        // Ajouter au temps total
        const sessionTime = this.getCurrentModeTime() * 60;
        this.totalTimeSpent += sessionTime;
        
        // Incrémenter les sessions complétées seulement pour les sessions de travail
        if (this.currentMode === 'work') {
            this.sessionsCompleted++;
        }
        
        // Mettre à jour les statistiques
        this.updateStats();
        
        // Notification
        this.showNotification();
        
        // Auto-switch vers le mode suivant
        this.autoSwitchMode();
    }
    
    autoSwitchMode() {
        if (this.currentMode === 'work') {
            // Après une session de travail, passer à une pause courte
            const shortBreakBtn = document.querySelector('[data-mode="short-break"]');
            this.switchMode(shortBreakBtn);
        } else {
            // Après une pause, revenir au travail
            const workBtn = document.querySelector('[data-mode="work"]');
            this.switchMode(workBtn);
        }
        
        // Les couleurs seront mises à jour automatiquement via switchMode
    }
    
    updateStats() {
        this.sessionsCompletedDisplay.textContent = this.sessionsCompleted;
        
        const totalHours = Math.floor(this.totalTimeSpent / 3600);
        const totalMinutes = Math.floor((this.totalTimeSpent % 3600) / 60);
        this.totalTimeDisplay.textContent = `${totalHours}h ${totalMinutes}m`;
    }
    
    showNotification() {
        // Vérifier si les notifications sont supportées
        if ('Notification' in window) {
            if (Notification.permission === 'granted') {
                const messages = {
                    'work': 'Session de travail terminée ! Prenez une pause.',
                    'short-break': 'Pause terminée ! Retournez au travail.',
                    'long-break': 'Pause longue terminée ! Prêt pour une nouvelle session.'
                };
                
                new Notification('ZenTimer', {
                    body: messages[this.currentMode],
                    icon: '/favicon.ico'
                });
            } else if (Notification.permission !== 'denied') {
                Notification.requestPermission().then(permission => {
                    if (permission === 'granted') {
                        this.showNotification();
                    }
                });
            }
        }
        
        // Notification audio (optionnel)
        this.playNotificationSound();
    }
    
    playNotificationSound() {
        // Créer un son de notification simple
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
        oscillator.frequency.setValueAtTime(600, audioContext.currentTime + 0.1);
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.3);
    }
}

// Initialiser l'application quand le DOM est chargé
document.addEventListener('DOMContentLoaded', () => {
    new PomodoroTimer();
}); 