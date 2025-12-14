// Admin authentication system

class AdminAuthManager {
    constructor() {
        this.apiBaseUrl = '/api/admin';
        this.currentAdmin = null;
        this.sessionTimeout = 60 * 60 * 1000; // 60 minutes for admin
        this.sessionTimer = null;
        
        this.init();
    }
    
    init() {
        this.checkExistingSession();
        this.bindEvents();
        this.startSessionMonitoring();
    }
    
    bindEvents() {
        const adminLoginForm = document.getElementById('adminLoginForm');
        if (adminLoginForm) {
            adminLoginForm.addEventListener('submit', (e) => this.handleAdminLogin(e));
        }
        
        const adminLogoutBtn = document.getElementById('adminLogoutBtn');
        if (adminLogoutBtn) {
            console.log('Binding admin logout button event listener');
            adminLogoutBtn.addEventListener('click', (e) => {
                console.log('Admin logout button clicked from admin auth manager');
                this.handleAdminLogout(e);
            });
        } else {
            console.log('Admin logout button not found during admin auth manager initialization');
        }
        
        // Handle session warnings and expiry
        document.addEventListener('adminSessionWarning', () => {
            this.showSessionWarning();
        });
        
        document.addEventListener('adminSessionExpired', () => {
            this.handleSessionExpiry();
        });
    }
    
    async handleAdminLogin(event) {
        event.preventDefault();
        
        const form = event.target;
        const formData = new FormData(form);
        const credentials = {
            username: formData.get('adminUsername'),
            password: formData.get('adminPassword')
        };
        
        // Clear previous errors
        this.clearErrors();
        
        // Validate input
        if (!this.validateAdminLoginInput(credentials)) {
            return;
        }
        
        // Show loading state
        this.setLoadingState(true);
        
        try {
            const response = await this.authenticateAdmin(credentials);
            
            if (response.success) {
                this.setCurrentAdmin(response.admin);
                this.redirectToAdminDashboard();
            } else {
                this.showError('adminLoginForm', response.message || languageManager.translate('invalid_credentials'));
            }
        } catch (error) {
            console.error('Admin login error:', error);
            this.showError('adminLoginForm', languageManager.translate('error') + ': ' + error.message);
        } finally {
            this.setLoadingState(false);
        }
    }
    
    async authenticateAdmin(credentials) {
        // Mock authentication - replace with actual API call
        return new Promise((resolve) => {
            setTimeout(() => {
                // Mock admin authentication logic
                if (credentials.username === 'admin' && credentials.password === 'admin123') {
                    resolve({
                        success: true,
                        admin: {
                            id: 'admin1',
                            username: credentials.username,
                            name: 'System Administrator',
                            role: 'admin',
                            permissions: ['read', 'write', 'delete', 'configure'],
                            token: 'mock-admin-jwt-token'
                        }
                    });
                } else {
                    resolve({
                        success: false,
                        message: languageManager.translate('invalid_credentials')
                    });
                }
            }, 1500); // Longer delay for admin login for security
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
    
    validateAdminLoginInput(credentials) {
        let isValid = true;
        
        // Validate username
        if (!credentials.username || credentials.username.trim().length === 0) {
            this.showError('adminUsernameError', languageManager.translate('required_field'));
            isValid = false;
        } else if (credentials.username.length < 3) {
            this.showError('adminUsernameError', languageManager.translate('invalid_username', 'Username must be at least 3 characters'));
            isValid = false;
        }
        
        // Validate password
        if (!credentials.password || credentials.password.length === 0) {
            this.showError('adminPasswordError', languageManager.translate('required_field'));
            isValid = false;
        } else if (credentials.password.length < 6) {
            this.showError('adminPasswordError', languageManager.translate('invalid_password'));
            isValid = false;
        }
        
        return isValid;
    }
    
    setCurrentAdmin(admin) {
        this.currentAdmin = admin;
        
        // Store in session storage with admin prefix
        sessionStorage.setItem('currentAdmin', JSON.stringify(admin));
        sessionStorage.setItem('adminLoginTime', Date.now().toString());
        
        // Reset session timer
        this.resetSessionTimer();
        
        // Log admin login for audit
        this.logAdminAction('login', 'Admin logged in', {
            username: admin.username,
            timestamp: new Date().toISOString()
        });
        
        // Dispatch admin login event
        document.dispatchEvent(new CustomEvent('adminLoggedIn', {
            detail: { admin: admin }
        }));
    }
    
    getCurrentAdmin() {
        if (!this.currentAdmin) {
            const stored = sessionStorage.getItem('currentAdmin');
            if (stored) {
                this.currentAdmin = JSON.parse(stored);
            }
        }
        return this.currentAdmin;
    }
    
    isAdminAuthenticated() {
        const admin = this.getCurrentAdmin();
        const loginTime = sessionStorage.getItem('adminLoginTime');
        
        if (!admin || !loginTime) {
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
    
    hasPermission(permission) {
        const admin = this.getCurrentAdmin();
        return admin && admin.permissions && admin.permissions.includes(permission);
    }
    
    handleAdminLogout(event) {
        if (event) {
            event.preventDefault();
        }
        
        console.log('Admin logout initiated');
        
        // Log admin logout for audit
        const admin = this.getCurrentAdmin();
        if (admin) {
            this.logAdminAction('logout', 'Admin logged out', {
                username: admin.username,
                timestamp: new Date().toISOString()
            });
        }
        
        this.clearAdminSession();
        
        // Show logout notification
        this.showNotification(languageManager.translate('logged_out', 'You have been logged out successfully.'), 'info');
        
        // Redirect after a short delay to show the notification
        setTimeout(() => {
            this.redirectToAdminLogin();
        }, 1000);
    }
    
    clearAdminSession() {
        this.currentAdmin = null;
        sessionStorage.removeItem('currentAdmin');
        sessionStorage.removeItem('adminLoginTime');
        
        if (this.sessionTimer) {
            clearTimeout(this.sessionTimer);
            this.sessionTimer = null;
        }
        
        // Dispatch admin logout event
        document.dispatchEvent(new CustomEvent('adminLoggedOut'));
    }
    
    checkExistingSession() {
        const currentPath = window.location.pathname;
        const isLoginPage = currentPath.includes('admin-login.html') || currentPath.endsWith('admin-login.html');
        const isDashboardPage = currentPath.includes('admin-dashboard.html') || currentPath.endsWith('admin-dashboard.html');
        
        if (this.isAdminAuthenticated()) {
            // Admin is already logged in, redirect if on login page
            if (isLoginPage) {
                this.redirectToAdminDashboard();
            }
        } else {
            // Admin is not authenticated, redirect if on protected page
            if (isDashboardPage) {
                this.redirectToAdminLogin();
            }
        }
    }
    
    startSessionMonitoring() {
        this.resetSessionTimer();
        
        // Reset timer on user activity (more restrictive for admin)
        ['mousedown', 'keypress'].forEach(event => {
            document.addEventListener(event, () => {
                if (this.isAdminAuthenticated()) {
                    this.resetSessionTimer();
                }
            }, { passive: true });
        });
    }
    
    resetSessionTimer() {
        if (this.sessionTimer) {
            clearTimeout(this.sessionTimer);
        }
        
        // Warning 10 minutes before expiry
        const warningTime = this.sessionTimeout - (10 * 60 * 1000);
        setTimeout(() => {
            if (this.isAdminAuthenticated()) {
                document.dispatchEvent(new CustomEvent('adminSessionWarning'));
            }
        }, warningTime);
        
        // Session expiry
        this.sessionTimer = setTimeout(() => {
            document.dispatchEvent(new CustomEvent('adminSessionExpired'));
        }, this.sessionTimeout);
    }
    
    showSessionWarning() {
        const message = languageManager.translate('admin_session_warning', 'Your admin session will expire in 10 minutes. Please save your work.');
        this.showNotification(message, 'warning');
    }
    
    handleSessionExpiry() {
        const admin = this.getCurrentAdmin();
        if (admin) {
            this.logAdminAction('session_expired', 'Admin session expired', {
                username: admin.username,
                timestamp: new Date().toISOString()
            });
        }
        
        this.clearAdminSession();
        const message = languageManager.translate('admin_session_expired', 'Your admin session has expired for security reasons.');
        this.showNotification(message, 'error');
        
        setTimeout(() => {
            this.redirectToAdminLogin();
        }, 3000);
    }
    
    redirectToAdminDashboard() {
        window.location.href = 'admin-dashboard.html';
    }
    
    redirectToAdminLogin() {
        window.location.href = 'admin-login.html';
    }
    
    setLoadingState(loading) {
        const submitBtn = document.querySelector('#adminLoginForm button[type="submit"]');
        const form = document.getElementById('adminLoginForm');
        
        if (loading) {
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.innerHTML = '<span class="spinner"></span> ' + languageManager.translate('authenticating', 'Authenticating...');
            }
            if (form) {
                form.classList.add('loading');
            }
        } else {
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.textContent = languageManager.translate('secure_login', 'Secure Login');
            }
            if (form) {
                form.classList.remove('loading');
            }
        }
    }
    
    showError(elementId, message) {
        const errorElement = document.getElementById(elementId + 'Error') || document.getElementById(elementId);
        if (errorElement) {
            if (errorElement.classList.contains('error-message')) {
                errorElement.textContent = message;
                errorElement.style.display = 'block';
            } else {
                // Create error element if it doesn't exist
                let errorEl = errorElement.querySelector('.error-message');
                if (!errorEl) {
                    errorEl = document.createElement('div');
                    errorEl.className = 'error-message';
                    errorElement.appendChild(errorEl);
                }
                errorEl.textContent = message;
                errorEl.style.display = 'block';
            }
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
        // Create notification element with admin styling
        const notification = document.createElement('div');
        notification.className = `notification notification-${type} admin-notification`;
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
            boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
            border: '2px solid rgba(255,255,255,0.2)'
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
        
        // Remove after 7 seconds (longer for admin notifications)
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 7000);
    }
    
    // Admin-specific audit logging
    logAdminAction(action, description, details = {}) {
        const admin = this.getCurrentAdmin();
        const logEntry = {
            timestamp: new Date().toISOString(),
            adminId: admin ? admin.id : 'unknown',
            adminUsername: admin ? admin.username : 'unknown',
            action: action,
            description: description,
            details: details,
            ipAddress: 'client-side', // Would be filled by server
            userAgent: navigator.userAgent
        };
        
        // Store locally for now (in real implementation, send to server)
        const auditLogs = JSON.parse(localStorage.getItem('adminAuditLogs') || '[]');
        auditLogs.unshift(logEntry);
        
        // Keep only last 1000 entries
        if (auditLogs.length > 1000) {
            auditLogs.splice(1000);
        }
        
        localStorage.setItem('adminAuditLogs', JSON.stringify(auditLogs));
        
        console.log('Admin action logged:', logEntry);
    }
    
    // Method to get audit logs (for admin dashboard)
    getAuditLogs(filters = {}) {
        const logs = JSON.parse(localStorage.getItem('adminAuditLogs') || '[]');
        
        // Apply filters
        let filteredLogs = logs;
        
        if (filters.dateFrom) {
            filteredLogs = filteredLogs.filter(log => 
                new Date(log.timestamp) >= new Date(filters.dateFrom)
            );
        }
        
        if (filters.dateTo) {
            filteredLogs = filteredLogs.filter(log => 
                new Date(log.timestamp) <= new Date(filters.dateTo)
            );
        }
        
        if (filters.action && filters.action !== 'all') {
            filteredLogs = filteredLogs.filter(log => 
                log.action === filters.action
            );
        }
        
        return filteredLogs;
    }
    
    // Method to refresh admin token
    async refreshAdminToken() {
        const admin = this.getCurrentAdmin();
        if (!admin || !admin.token) {
            return false;
        }
        
        try {
            const response = await fetch(`${this.apiBaseUrl}/auth/refresh`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${admin.token}`,
                    'Content-Type': 'application/json'
                }
            });
            
            if (response.ok) {
                const data = await response.json();
                admin.token = data.token;
                this.setCurrentAdmin(admin);
                return true;
            }
        } catch (error) {
            console.error('Admin token refresh failed:', error);
        }
        
        return false;
    }
}

// Initialize admin auth manager when DOM is loaded
let adminAuthManager;

document.addEventListener('DOMContentLoaded', () => {
    adminAuthManager = new AdminAuthManager();
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AdminAuthManager;
}