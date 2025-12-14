// Countdown timer for allocation round

class CountdownTimer {
    constructor() {
        this.endTime = null;
        this.timerInterval = null;
        this.warningThreshold = 60 * 60 * 1000; // 1 hour in milliseconds
        this.isWarning = false;
        
        this.init();
    }
    
    init() {
        this.loadEndTime();
        this.bindEvents();
        this.startTimer();
    }
    
    bindEvents() {
        // Listen for language changes to update labels
        document.addEventListener('languageChanged', () => {
            this.updateLabels();
        });
        
        // Listen for timer updates from server
        document.addEventListener('timerUpdate', (event) => {
            this.updateEndTime(event.detail.endTime);
        });
    }
    
    async loadEndTime() {
        try {
            // In a real implementation, this would fetch from the API
            const response = await this.fetchRoundEndTime();
            this.endTime = response.endTime;
            
        } catch (error) {
            console.error('Error loading round end time:', error);
            // Fallback to a mock end time (2 hours from now)
            this.endTime = Date.now() + (2 * 60 * 60 * 1000);
        }
    }
    
    async fetchRoundEndTime() {
        // Mock API call - replace with actual implementation
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    endTime: Date.now() + (2 * 60 * 60 * 1000), // 2 hours from now
                    roundId: 'round-2024-1',
                    status: 'active'
                });
            }, 500);
        });
        
        /* Actual implementation would look like:
        const response = await fetch('/api/allocation/current-round');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return await response.json();
        */
    }
    
    startTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
        }
        
        this.updateDisplay();
        
        this.timerInterval = setInterval(() => {
            this.updateDisplay();
        }, 1000);
    }
    
    updateDisplay() {
        if (!this.endTime) return;
        
        const now = Date.now();
        const remaining = this.endTime - now;
        
        if (remaining <= 0) {
            this.handleTimeExpired();
            return;
        }
        
        const timeComponents = this.calculateTimeComponents(remaining);
        this.displayTime(timeComponents);
        this.checkWarningState(remaining);
    }
    
    calculateTimeComponents(milliseconds) {
        const totalSeconds = Math.floor(milliseconds / 1000);
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;
        
        return { hours, minutes, seconds };
    }
    
    displayTime(timeComponents) {
        const hoursEl = document.getElementById('hours');
        const minutesEl = document.getElementById('minutes');
        const secondsEl = document.getElementById('seconds');
        
        if (hoursEl) {
            hoursEl.textContent = timeComponents.hours.toString().padStart(2, '0');
        }
        if (minutesEl) {
            minutesEl.textContent = timeComponents.minutes.toString().padStart(2, '0');
        }
        if (secondsEl) {
            secondsEl.textContent = timeComponents.seconds.toString().padStart(2, '0');
        }
    }
    
    checkWarningState(remaining) {
        const countdownDisplay = document.getElementById('countdownTimer');
        if (!countdownDisplay) return;
        
        if (remaining <= this.warningThreshold && !this.isWarning) {
            // Enter warning state
            this.isWarning = true;
            countdownDisplay.classList.add('warning');
            this.showWarningNotification();
            
        } else if (remaining > this.warningThreshold && this.isWarning) {
            // Exit warning state
            this.isWarning = false;
            countdownDisplay.classList.remove('warning');
        }
    }
    
    showWarningNotification() {
        const message = languageManager.translate('time_warning', 'Warning: Less than 1 hour remaining to submit your choice!');
        this.showNotification(message, 'warning');
        
        // Show additional warnings at specific intervals
        setTimeout(() => {
            if (this.isWarning) {
                const msg = languageManager.translate('time_critical', 'Critical: Please submit your department choice soon!');
                this.showNotification(msg, 'error');
            }
        }, 30 * 60 * 1000); // 30 minutes later
    }
    
    handleTimeExpired() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
        
        // Display expired state
        this.displayExpiredState();
        
        // Disable form interactions
        this.disableInteractions();
        
        // Show expiration notification
        const message = languageManager.translate('time_expired', 'Time has expired! You can no longer submit or change your choice.');
        this.showNotification(message, 'error');
        
        // Dispatch expiration event
        document.dispatchEvent(new CustomEvent('roundExpired', {
            detail: { endTime: this.endTime }
        }));
    }
    
    displayExpiredState() {
        const hoursEl = document.getElementById('hours');
        const minutesEl = document.getElementById('minutes');
        const secondsEl = document.getElementById('seconds');
        const countdownDisplay = document.getElementById('countdownTimer');
        
        if (hoursEl) hoursEl.textContent = '00';
        if (minutesEl) minutesEl.textContent = '00';
        if (secondsEl) secondsEl.textContent = '00';
        
        if (countdownDisplay) {
            countdownDisplay.classList.add('expired');
            countdownDisplay.classList.remove('warning');
        }
        
        // Update label to show expired state
        const label = document.querySelector('.countdown-label');
        if (label) {
            label.textContent = languageManager.translate('round_expired', 'Allocation round has ended');
            label.style.color = 'var(--danger-color)';
        }
    }
    
    disableInteractions() {
        // Disable department selection
        const selectedDepartment = document.getElementById('selectedDepartment');
        const submitChoiceBtn = document.getElementById('submitChoiceBtn');
        
        if (selectedDepartment) {
            selectedDepartment.disabled = true;
        }
        if (submitChoiceBtn) {
            submitChoiceBtn.disabled = true;
            submitChoiceBtn.textContent = languageManager.translate('time_expired_short', 'Time Expired');
        }
        
        // Add visual indicators
        const choiceCard = document.querySelector('.choice-card');
        if (choiceCard) {
            choiceCard.classList.add('expired');
        }
    }
    
    updateEndTime(newEndTime) {
        this.endTime = newEndTime;
        
        // Reset warning state if time was extended
        const remaining = this.endTime - Date.now();
        if (remaining > this.warningThreshold && this.isWarning) {
            this.isWarning = false;
            const countdownDisplay = document.getElementById('countdownTimer');
            if (countdownDisplay) {
                countdownDisplay.classList.remove('warning', 'expired');
            }
            
            // Re-enable interactions if they were disabled
            this.enableInteractions();
        }
        
        // Restart timer if it was stopped
        if (!this.timerInterval) {
            this.startTimer();
        }
    }
    
    enableInteractions() {
        const selectedDepartment = document.getElementById('selectedDepartment');
        const submitChoiceBtn = document.getElementById('submitChoiceBtn');
        
        if (selectedDepartment) {
            selectedDepartment.disabled = false;
        }
        if (submitChoiceBtn) {
            submitChoiceBtn.disabled = false;
            submitChoiceBtn.textContent = languageManager.translate('submit_binding_choice', 'Submit Binding Choice');
        }
        
        const choiceCard = document.querySelector('.choice-card');
        if (choiceCard) {
            choiceCard.classList.remove('expired');
        }
        
        // Update label
        const label = document.querySelector('.countdown-label');
        if (label) {
            label.textContent = languageManager.translate('until_round_ends', 'Until allocation round ends');
            label.style.color = '';
        }
    }
    
    updateLabels() {
        const label = document.querySelector('.countdown-label');
        if (label && !this.isExpired()) {
            label.textContent = languageManager.translate('until_round_ends', 'Until allocation round ends');
        }
    }
    
    isExpired() {
        return this.endTime && Date.now() >= this.endTime;
    }
    
    getRemainingTime() {
        if (!this.endTime) return 0;
        return Math.max(0, this.endTime - Date.now());
    }
    
    getRemainingTimeFormatted() {
        const remaining = this.getRemainingTime();
        if (remaining === 0) {
            return languageManager.translate('expired', 'Expired');
        }
        
        const components = this.calculateTimeComponents(remaining);
        
        if (components.hours > 0) {
            return `${components.hours}h ${components.minutes}m ${components.seconds}s`;
        } else if (components.minutes > 0) {
            return `${components.minutes}m ${components.seconds}s`;
        } else {
            return `${components.seconds}s`;
        }
    }
    
    // Method to sync with server time
    async syncWithServer() {
        try {
            const response = await this.fetchRoundEndTime();
            this.updateEndTime(response.endTime);
            
            console.log('Timer synced with server');
        } catch (error) {
            console.error('Failed to sync timer with server:', error);
        }
    }
    
    // Method to handle visibility change (pause/resume timer when tab is hidden/visible)
    handleVisibilityChange() {
        if (document.hidden) {
            // Tab is hidden, we might want to reduce update frequency
            if (this.timerInterval) {
                clearInterval(this.timerInterval);
                this.timerInterval = setInterval(() => {
                    this.updateDisplay();
                }, 5000); // Update every 5 seconds when hidden
            }
        } else {
            // Tab is visible, resume normal frequency and sync with server
            if (this.timerInterval) {
                clearInterval(this.timerInterval);
                this.timerInterval = setInterval(() => {
                    this.updateDisplay();
                }, 1000); // Update every second when visible
            }
            
            // Sync with server when tab becomes visible
            this.syncWithServer();
        }
    }
    
    showNotification(message, type = 'info') {
        // Reuse the notification system from auth.js
        if (authManager && authManager.showNotification) {
            authManager.showNotification(message, type);
        }
    }
    
    destroy() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }
}

// Initialize timer when DOM is loaded
let countdownTimer;

document.addEventListener('DOMContentLoaded', () => {
    // Only initialize on student dashboard
    if (document.getElementById('countdownTimer')) {
        countdownTimer = new CountdownTimer();
        
        // Handle visibility changes
        document.addEventListener('visibilitychange', () => {
            if (countdownTimer) {
                countdownTimer.handleVisibilityChange();
            }
        });
        
        // Sync with server periodically (every 5 minutes)
        setInterval(() => {
            if (countdownTimer && !document.hidden) {
                countdownTimer.syncWithServer();
            }
        }, 5 * 60 * 1000);
    }
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CountdownTimer;
}