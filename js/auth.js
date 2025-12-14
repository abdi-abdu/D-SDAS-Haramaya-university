// Authentication system for student login

class AuthManager {
    constructor() {
        this.apiBaseUrl = '/api'; // Placeholder for API endpoint
        this.currentUser = null;
        this.sessionTimeout = 30 * 60 * 1000; // 30 minutes
        this.sessionTimer = null;
        
        this.init();
    }
    
    init() {
        this.checkExistingSession();
        this.bindEvents();
        this.startSessionMonitoring();
    }
    
    bindEvents() {
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }
        
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            console.log('Binding logout button event listener');
            logoutBtn.addEventListener('click', (e) => {
                console.log('Logout button clicked from auth manager');
                this.handleLogout(e);
            });
        } else {
            console.log('Logout button not found during auth manager initialization');
        }
        
        // Handle session warnings
        document.addEventListener('sessionWarning', () => {
            this.showSessionWarning();
        });
        
        // Handle session expiry
        document.addEventListener('sessionExpired', () => {
            this.handleSessionExpiry();
        });
    }
    
    async handleLogin(event) {
        event.preventDefault();
        
        const form = event.target;
        const formData = new FormData(form);
        const credentials = {
            studentId: formData.get('studentId'),
            password: formData.get('password')
        };
        
        // Clear previous errors
        this.clearErrors();
        
        // Validate input
        if (!this.validateLoginInput(credentials)) {
            return;
        }
        
        // Show loading state
        this.setLoadingState(true);
        
        try {
            // Simulate API call - replace with actual API endpoint
            const response = await this.authenticateUser(credentials);
            
            if (response.success) {
                this.setCurrentUser(response.user);
                this.redirectToDashboard();
            } else {
                this.showError('loginForm', response.message || languageManager.translate('invalid_credentials'));
            }
        } catch (error) {
            console.error('Login error:', error);
            this.showError('loginForm', languageManager.translate('error') + ': ' + error.message);
        } finally {
            this.setLoadingState(false);
        }
    }
    
    async authenticateUser(credentials) {
        // Placeholder for actual API call
        // This would normally make a fetch request to your authentication endpoint
        
        return new Promise((resolve) => {
            setTimeout(() => {
                // Mock authentication logic
                if (credentials.studentId && credentials.password.length >= 6) {
                    resolve({
                        success: true,
                        user: {
                            id: credentials.studentId,
                            name: 'John Doe', // This would come from the API
                            admissionRank: 1234,
                            campus: 'main',
                            token: 'mock-jwt-token'
                        }
                    });
                } else {
                    resolve({
                        success: false,
                        message: languageManager.translate('invalid_credentials')
                    });
                }
            }, 1000); // Simulate network delay
        });
        
        /* Actual implementation would look like:
        const response = await fetch(`${this.apiBaseUrl}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(credentials)
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        return await response.json();
        */
    }
    
    validateLoginInput(credentials) {
        let isValid = true;
        
        // Validate student ID
        if (!credentials.studentId || credentials.studentId.trim().length === 0) {
            this.showError('studentIdError', languageManager.translate('required_field'));
            isValid = false;
        } else if (!/^[A-Za-z0-9]+$/.test(credentials.studentId)) {
            this.showError('studentIdError', languageManager.translate('invalid_student_id'));
            isValid = false;
        }
        
        // Validate password
        if (!credentials.password || credentials.password.length === 0) {
            this.showError('passwordError', languageManager.translate('required_field'));
            isValid = false;
        } else if (credentials.password.length < 6) {
            this.showError('passwordError', languageManager.translate('invalid_password'));
            isValid = false;
        }
        
        return isValid;
    }
    
    setCurrentUser(user) {
        this.currentUser = user;
        
        // Store in session storage (not localStorage for security)
        sessionStorage.setItem('currentUser', JSON.stringify(user));
        sessionStorage.setItem('loginTime', Date.now().toString());
        
        // Reset session timer
        this.resetSessionTimer();
        
        // Dispatch login event
        document.dispatchEvent(new CustomEvent('userLoggedIn', {
            detail: { user: user }
        }));
    }
    
    getCurrentUser() {
        if (!this.currentUser) {
            const stored = sessionStorage.getItem('currentUser');
            if (stored) {
                this.currentUser = JSON.parse(stored);
            }
        }
        return this.currentUser;
    }
    
    isAuthenticated() {
        const user = this.getCurrentUser();
        const loginTime = sessionStorage.getItem('loginTime');
        
        if (!user || !loginTime) {
            return false;
        }
        
        // Check if session has expired
        const elapsed = Date.now() - parseInt(loginTime);
        if (elapsed > this.sessionTimeout) {
            this.handleSessionExpiry();
            return false;
        }
        
        return true;
    }
    
    handleLogout(event) {
        if (event) {
            event.preventDefault();
        }
        
        console.log('Student logout initiated');
        this.clearSession();
        
        // Show logout notification
        this.showNotification(languageManager.translate('logged_out', 'You have been logged out successfully.'), 'info');
        
        // Redirect after a short delay to show the notification
        setTimeout(() => {
            this.redirectToLogin();
        }, 1000);
    }
    
    clearSession() {
        this.currentUser = null;
        sessionStorage.removeItem('currentUser');
        sessionStorage.removeItem('loginTime');
        
        if (this.sessionTimer) {
            clearTimeout(this.sessionTimer);
            this.sessionTimer = null;
        }
        
        // Dispatch logout event
        document.dispatchEvent(new CustomEvent('userLoggedOut'));
    }
    
    checkExistingSession() {
        const currentPath = window.location.pathname;
        const isLoginPage = currentPath === '/' || currentPath.includes('index.html') || currentPath.endsWith('index.html');
        const isDashboardPage = currentPath.includes('student-dashboard.html') || currentPath.endsWith('student-dashboard.html');
        
        if (this.isAuthenticated()) {
            // User is already logged in, redirect if on login page
            if (isLoginPage) {
                this.redirectToDashboard();
            }
        } else {
            // User is not authenticated, redirect if on protected page
            if (isDashboardPage) {
                this.redirectToLogin();
            }
        }
    }
    
    startSessionMonitoring() {
        this.resetSessionTimer();
        
        // Reset timer on user activity
        ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'].forEach(event => {
            document.addEventListener(event, () => {
                if (this.isAuthenticated()) {
                    this.resetSessionTimer();
                }
            }, { passive: true });
        });
    }
    
    resetSessionTimer() {
        if (this.sessionTimer) {
            clearTimeout(this.sessionTimer);
        }
        
        // Warning 5 minutes before expiry
        const warningTime = this.sessionTimeout - (5 * 60 * 1000);
        setTimeout(() => {
            if (this.isAuthenticated()) {
                document.dispatchEvent(new CustomEvent('sessionWarning'));
            }
        }, warningTime);
        
        // Session expiry
        this.sessionTimer = setTimeout(() => {
            document.dispatchEvent(new CustomEvent('sessionExpired'));
        }, this.sessionTimeout);
    }
    
    showSessionWarning() {
        const message = languageManager.translate('session_warning', 'Your session will expire in 5 minutes. Please save your work.');
        this.showNotification(message, 'warning');
    }
    
    handleSessionExpiry() {
        this.clearSession();
        const message = languageManager.translate('session_expired');
        this.showNotification(message, 'error');
        
        setTimeout(() => {
            this.redirectToLogin();
        }, 3000);
    }
    
    redirectToDashboard() {
        window.location.href = 'student-dashboard.html';
    }
    
    redirectToLogin() {
        window.location.href = 'index.html';
    }
    
    setLoadingState(loading) {
        const submitBtn = document.querySelector('#loginForm button[type="submit"]');
        const form = document.getElementById('loginForm');
        
        if (loading) {
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.innerHTML = '<span class="spinner"></span> ' + languageManager.translate('loading');
            }
            if (form) {
                form.classList.add('loading');
            }
        } else {
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.textContent = languageManager.translate('login');
            }
            if (form) {
                form.classList.remove('loading');
            }
        }
    }
    
    showError(elementId, message) {
        const errorElement = document.getElementById(elementId);
        if (errorElement) {
            errorElement.textContent = message;
            errorElement.style.display = 'block';
        }
    }
    
    clearErrors() {
        const errorElements = document.querySelectorAll('.error-message');
        errorElements.forEach(element => {
            element.textContent = '';
            element.style.display = 'none';
        });
    }
    
    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        // Style the notification
        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            padding: '1rem 1.5rem',
            borderRadius: '4px',
            color: 'white',
            fontWeight: '500',
            zIndex: '9999',
            maxWidth: '400px',
            boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
        });
        
        // Set background color based on type
        const colors = {
            info: '#17a2b8',
            success: '#28a745',
            warning: '#ffc107',
            error: '#dc3545'
        };
        notification.style.backgroundColor = colors[type] || colors.info;
        
        // Add to page
        document.body.appendChild(notification);
        
        // Remove after 5 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 5000);
    }
    
    // Method to refresh authentication token
    async refreshToken() {
        const user = this.getCurrentUser();
        if (!user || !user.token) {
            return false;
        }
        
        try {
            // Placeholder for token refresh API call
            const response = await fetch(`${this.apiBaseUrl}/auth/refresh`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${user.token}`,
                    'Content-Type': 'application/json'
                }
            });
            
            if (response.ok) {
                const data = await response.json();
                user.token = data.token;
                this.setCurrentUser(user);
                return true;
            }
        } catch (error) {
            console.error('Token refresh failed:', error);
        }
        
        return false;
    }
}

// Initialize auth manager when DOM is loaded
let authManager;

document.addEventListener('DOMContentLoaded', () => {
    authManager = new AuthManager();
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AuthManager;
}