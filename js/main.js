// Main application initialization and global utilities

class DSdasApp {
    constructor() {
        this.version = '1.0.0';
        this.apiBaseUrl = '/api';
        this.isProduction = window.location.hostname !== 'localhost';
        
        this.init();
    }
    
    init() {
        this.setupGlobalErrorHandling();
        this.setupServiceWorker();
        this.setupAccessibility();
        this.setupPerformanceMonitoring();
        this.bindGlobalEvents();
        
        console.log(`D-SDAS v${this.version} initialized`);
    }
    
    setupGlobalErrorHandling() {
        // Handle uncaught JavaScript errors
        window.addEventListener('error', (event) => {
            console.error('Global error:', event.error);
            this.logError('javascript_error', event.error.message, {
                filename: event.filename,
                lineno: event.lineno,
                colno: event.colno,
                stack: event.error.stack
            });
        });
        
        // Handle unhandled promise rejections
        window.addEventListener('unhandledrejection', (event) => {
            console.error('Unhandled promise rejection:', event.reason);
            this.logError('promise_rejection', event.reason.message || 'Unhandled promise rejection', {
                reason: event.reason
            });
        });
    }
    
    setupServiceWorker() {
        // Register service worker for offline functionality (if available)
        if ('serviceWorker' in navigator && this.isProduction) {
            navigator.serviceWorker.register('/sw.js')
                .then(registration => {
                    console.log('Service Worker registered:', registration);
                })
                .catch(error => {
                    console.log('Service Worker registration failed:', error);
                });
        }
    }
    
    setupAccessibility() {
        // Enhance keyboard navigation
        document.addEventListener('keydown', (event) => {
            // Escape key closes modals
            if (event.key === 'Escape') {
                const openModal = document.querySelector('.modal[style*="block"]');
                if (openModal) {
                    openModal.style.display = 'none';
                }
            }
            
            // Enter key on buttons
            if (event.key === 'Enter' && event.target.tagName === 'BUTTON') {
                event.target.click();
            }
        });
        
        // Add focus indicators for keyboard navigation
        document.addEventListener('keydown', (event) => {
            if (event.key === 'Tab') {
                document.body.classList.add('keyboard-navigation');
            }
        });
        
        document.addEventListener('mousedown', () => {
            document.body.classList.remove('keyboard-navigation');
        });
        
        // Announce page changes to screen readers
        this.announcePageChanges();
    }
    
    announcePageChanges() {
        // Create live region for screen reader announcements
        const liveRegion = document.createElement('div');
        liveRegion.setAttribute('aria-live', 'polite');
        liveRegion.setAttribute('aria-atomic', 'true');
        liveRegion.className = 'sr-only';
        liveRegion.id = 'live-region';
        
        Object.assign(liveRegion.style, {
            position: 'absolute',
            left: '-10000px',
            width: '1px',
            height: '1px',
            overflow: 'hidden'
        });
        
        document.body.appendChild(liveRegion);
    }
    
    announce(message) {
        const liveRegion = document.getElementById('live-region');
        if (liveRegion) {
            liveRegion.textContent = message;
        }
    }
    
    setupPerformanceMonitoring() {
        // Monitor page load performance
        window.addEventListener('load', () => {
            if ('performance' in window) {
                const perfData = performance.getEntriesByType('navigation')[0];
                const loadTime = perfData.loadEventEnd - perfData.loadEventStart;
                
                console.log(`Page load time: ${loadTime}ms`);
                
                // Log slow page loads
                if (loadTime > 5000) {
                    this.logError('slow_page_load', `Page loaded in ${loadTime}ms`, {
                        loadTime: loadTime,
                        url: window.location.href
                    });
                }
            }
        });
        
        // Monitor memory usage (if available)
        if ('memory' in performance) {
            setInterval(() => {
                const memory = performance.memory;
                if (memory.usedJSHeapSize > memory.jsHeapSizeLimit * 0.9) {
                    console.warn('High memory usage detected');
                }
            }, 30000); // Check every 30 seconds
        }
    }
    
    bindGlobalEvents() {
        // Handle online/offline status
        window.addEventListener('online', () => {
            this.handleOnlineStatus(true);
        });
        
        window.addEventListener('offline', () => {
            this.handleOnlineStatus(false);
        });
        
        // Handle page visibility changes
        document.addEventListener('visibilitychange', () => {
            this.handleVisibilityChange();
        });
        
        // Handle browser back/forward navigation
        window.addEventListener('popstate', (event) => {
            this.handlePopState(event);
        });
        
        // Handle form submissions globally
        document.addEventListener('submit', (event) => {
            this.handleFormSubmission(event);
        });
    }
    
    handleOnlineStatus(isOnline) {
        const statusIndicator = this.createStatusIndicator();
        
        if (isOnline) {
            statusIndicator.textContent = languageManager.translate('online');
            statusIndicator.className = 'status-indicator online';
            this.announce(languageManager.translate('connection_restored', 'Connection restored'));
        } else {
            statusIndicator.textContent = languageManager.translate('offline');
            statusIndicator.className = 'status-indicator offline';
            this.announce(languageManager.translate('connection_lost', 'Connection lost - working offline'));
        }
        
        // Remove indicator after 3 seconds if online
        if (isOnline) {
            setTimeout(() => {
                if (statusIndicator.parentNode) {
                    statusIndicator.parentNode.removeChild(statusIndicator);
                }
            }, 3000);
        }
    }
    
    createStatusIndicator() {
        // Remove existing indicator
        const existing = document.getElementById('status-indicator');
        if (existing) {
            existing.parentNode.removeChild(existing);
        }
        
        const indicator = document.createElement('div');
        indicator.id = 'status-indicator';
        
        Object.assign(indicator.style, {
            position: 'fixed',
            top: '10px',
            left: '50%',
            transform: 'translateX(-50%)',
            padding: '0.5rem 1rem',
            borderRadius: '4px',
            color: 'white',
            fontWeight: '500',
            zIndex: '10000',
            fontSize: '0.875rem'
        });
        
        document.body.appendChild(indicator);
        return indicator;
    }
    
    handleVisibilityChange() {
        if (document.hidden) {
            // Page is hidden - reduce activity
            console.log('Page hidden - reducing activity');
        } else {
            // Page is visible - resume normal activity
            console.log('Page visible - resuming normal activity');
            
            // Sync data when page becomes visible
            this.syncData();
        }
    }
    
    handlePopState(event) {
        // Handle browser navigation
        console.log('Navigation state changed:', event.state);
    }
    
    handleFormSubmission(event) {
        const form = event.target;
        
        // Add loading state to form
        form.classList.add('submitting');
        
        // Find submit button and add loading state
        const submitBtn = form.querySelector('button[type="submit"]');
        if (submitBtn && !submitBtn.disabled) {
            const originalText = submitBtn.textContent;
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<span class="spinner"></span> ' + languageManager.translate('submitting', 'Submitting...');
            
            // Store original text for restoration
            submitBtn.dataset.originalText = originalText;
        }
    }
    
    restoreFormState(form) {
        form.classList.remove('submitting');
        
        const submitBtn = form.querySelector('button[type="submit"]');
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = submitBtn.dataset.originalText || 'Submit';
        }
    }
    
    async syncData() {
        // Sync application data when needed
        try {
            // This would sync with server in a real implementation
            console.log('Syncing data...');
            
            // Dispatch sync event
            document.dispatchEvent(new CustomEvent('dataSync', {
                detail: { timestamp: Date.now() }
            }));
            
        } catch (error) {
            console.error('Data sync failed:', error);
        }
    }
    
    logError(type, message, details = {}) {
        const errorLog = {
            timestamp: new Date().toISOString(),
            type: type,
            message: message,
            details: details,
            url: window.location.href,
            userAgent: navigator.userAgent
        };
        
        // Store locally
        const errors = JSON.parse(localStorage.getItem('errorLogs') || '[]');
        errors.unshift(errorLog);
        
        // Keep only last 100 errors
        if (errors.length > 100) {
            errors.splice(100);
        }
        
        localStorage.setItem('errorLogs', JSON.stringify(errors));
        
        // In production, send to server
        if (this.isProduction) {
            this.sendErrorToServer(errorLog);
        }
    }
    
    async sendErrorToServer(errorLog) {
        try {
            await fetch(`${this.apiBaseUrl}/errors`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(errorLog)
            });
        } catch (error) {
            console.error('Failed to send error to server:', error);
        }
    }
    
    // Utility methods
    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
    
    validateFileType(file, allowedTypes) {
        const fileExtension = file.name.split('.').pop().toLowerCase();
        return allowedTypes.includes(fileExtension);
    }
    
    validateFileSize(file, maxSizeInMB) {
        const maxSizeInBytes = maxSizeInMB * 1024 * 1024;
        return file.size <= maxSizeInBytes;
    }
    
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
    
    throttle(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }
    
    // Method to check system requirements
    checkSystemRequirements() {
        const requirements = {
            localStorage: 'localStorage' in window,
            sessionStorage: 'sessionStorage' in window,
            fetch: 'fetch' in window,
            promises: 'Promise' in window,
            es6: (() => {
                try {
                    eval('const test = () => {};');
                    return true;
                } catch (e) {
                    return false;
                }
            })()
        };
        
        const unsupported = Object.keys(requirements).filter(key => !requirements[key]);
        
        if (unsupported.length > 0) {
            console.warn('Unsupported features:', unsupported);
            this.showBrowserCompatibilityWarning();
        }
        
        return unsupported.length === 0;
    }
    
    showBrowserCompatibilityWarning() {
        const warning = document.createElement('div');
        warning.className = 'browser-warning';
        warning.innerHTML = `
            <h3>${languageManager.translate('browser_compatibility', 'Browser Compatibility Warning')}</h3>
            <p>${languageManager.translate('browser_outdated', 'Your browser may not support all features of this application. Please update to a modern browser.')}</p>
            <button onclick="this.parentNode.style.display='none'">${languageManager.translate('dismiss', 'Dismiss')}</button>
        `;
        
        Object.assign(warning.style, {
            position: 'fixed',
            top: '0',
            left: '0',
            right: '0',
            background: '#ffc107',
            color: '#856404',
            padding: '1rem',
            textAlign: 'center',
            zIndex: '10001',
            borderBottom: '2px solid #e0a800'
        });
        
        document.body.insertBefore(warning, document.body.firstChild);
    }
    
    // Method to get application info
    getAppInfo() {
        return {
            version: this.version,
            buildDate: '2024-12-14', // This would be set during build
            environment: this.isProduction ? 'production' : 'development',
            features: {
                offline: 'serviceWorker' in navigator,
                notifications: 'Notification' in window,
                geolocation: 'geolocation' in navigator
            }
        };
    }
}

// Initialize application when DOM is loaded
let dsdasApp;

document.addEventListener('DOMContentLoaded', () => {
    dsdasApp = new DSdasApp();
    
    // Check system requirements
    if (!dsdasApp.checkSystemRequirements()) {
        console.warn('Some system requirements are not met');
    }
    
    // Add global CSS for accessibility
    const accessibilityCSS = `
        .keyboard-navigation *:focus {
            outline: 3px solid var(--primary-green) !important;
            outline-offset: 2px !important;
        }
        
        .status-indicator.online {
            background-color: var(--success-color);
        }
        
        .status-indicator.offline {
            background-color: var(--danger-color);
        }
        
        .submitting {
            opacity: 0.7;
            pointer-events: none;
        }
        
        @media (prefers-reduced-motion: reduce) {
            .spinner {
                animation: none !important;
            }
        }
    `;
    
    const style = document.createElement('style');
    style.textContent = accessibilityCSS;
    document.head.appendChild(style);
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = DSdasApp;
}