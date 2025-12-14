// Admin dashboard functionality

class AdminDashboard {
    constructor() {
        this.apiBaseUrl = '/api/admin';
        this.currentSection = 'dashboard';
        this.refreshInterval = null;
        this.stats = {};
        
        this.init();
    }
    
    init() {
        // Check admin authentication
        if (!adminAuthManager.isAdminAuthenticated()) {
            adminAuthManager.redirectToAdminLogin();
            return;
        }
        
        this.bindEvents();
        this.loadDashboardData();
        this.startAutoRefresh();
    }
    
    bindEvents() {
        // Admin logout button - ensure it's properly bound
        const adminLogoutBtn = document.getElementById('adminLogoutBtn');
        if (adminLogoutBtn && adminAuthManager) {
            adminLogoutBtn.addEventListener('click', (e) => {
                console.log('Admin logout button clicked from dashboard');
                adminAuthManager.handleAdminLogout(e);
            });
        }
        
        // Navigation
        const navItems = document.querySelectorAll('.nav-item a');
        navItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const section = item.dataset.section;
                if (section) {
                    this.switchSection(section);
                }
            });
        });
        
        // Language change event
        document.addEventListener('languageChanged', () => {
            this.updateDashboardContent();
        });
        
        // Admin logout
        document.addEventListener('adminLoggedOut', () => {
            this.cleanup();
        });
        
        // Refresh button (if exists)
        const refreshBtn = document.getElementById('refreshDashboard');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', () => {
                this.loadDashboardData();
            });
        }
    }
    
    switchSection(sectionId) {
        // Update navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        
        const activeNavItem = document.querySelector(`[data-section="${sectionId}"]`)?.parentElement;
        if (activeNavItem) {
            activeNavItem.classList.add('active');
        }
        
        // Update content sections
        document.querySelectorAll('.content-section').forEach(section => {
            section.classList.remove('active');
        });
        
        const targetSection = document.getElementById(sectionId);
        if (targetSection) {
            targetSection.classList.add('active');
        }
        
        this.currentSection = sectionId;
        
        // Load section-specific data
        this.loadSectionData(sectionId);
        
        // Log navigation for audit
        adminAuthManager.logAdminAction('navigation', `Navigated to ${sectionId} section`, {
            section: sectionId
        });
    }
    
    async loadDashboardData() {
        try {
            this.showLoadingState(true);
            
            // Load all dashboard data
            const [stats, activity] = await Promise.all([
                this.fetchSystemStats(),
                this.fetchRecentActivity()
            ]);
            
            this.stats = stats;
            this.updateStatsDisplay(stats);
            this.updateActivityDisplay(activity);
            
        } catch (error) {
            console.error('Error loading dashboard data:', error);
            this.showNotification(languageManager.translate('error') + ': ' + error.message, 'error');
        } finally {
            this.showLoadingState(false);
        }
    }
    
    async fetchSystemStats() {
        // Mock data - replace with actual API call
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    totalStudents: 2847,
                    activeRound: 'Round 2024-1',
                    totalSubmissions: 1923,
                    totalDepartments: 45,
                    systemStatus: 'operational',
                    lastUpdate: new Date().toISOString()
                });
            }, 500);
        });
    }
    
    async fetchRecentActivity() {
        // Mock data - replace with actual API call
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve([
                    {
                        id: 1,
                        description: 'Student submission received',
                        timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
                        type: 'submission'
                    },
                    {
                        id: 2,
                        description: 'Configuration updated',
                        timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
                        type: 'config'
                    },
                    {
                        id: 3,
                        description: 'Data upload completed',
                        timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
                        type: 'upload'
                    },
                    {
                        id: 4,
                        description: 'Admin login: admin',
                        timestamp: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
                        type: 'auth'
                    },
                    {
                        id: 5,
                        description: 'System backup completed',
                        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
                        type: 'system'
                    }
                ]);
            }, 300);
        });
    }
    
    updateStatsDisplay(stats) {
        const elements = {
            totalStudents: document.getElementById('totalStudents'),
            activeRound: document.getElementById('activeRound'),
            totalSubmissions: document.getElementById('totalSubmissions'),
            totalDepartments: document.getElementById('totalDepartments')
        };
        
        Object.keys(elements).forEach(key => {
            const element = elements[key];
            if (element && stats[key] !== undefined) {
                if (typeof stats[key] === 'number') {
                    element.textContent = languageManager.formatNumber(stats[key]);
                } else {
                    element.textContent = stats[key];
                }
            }
        });
        
        // Update last refresh time
        const lastUpdate = document.getElementById('lastUpdate');
        if (lastUpdate) {
            const updateTime = new Date(stats.lastUpdate || Date.now());
            lastUpdate.textContent = languageManager.formatTime(updateTime);
        }
    }
    
    updateActivityDisplay(activities) {
        const activityList = document.getElementById('activityList');
        if (!activityList) return;
        
        activityList.innerHTML = '';
        
        if (activities.length === 0) {
            const noActivity = document.createElement('div');
            noActivity.className = 'no-activity';
            noActivity.textContent = languageManager.translate('no_recent_activity', 'No recent activity');
            activityList.appendChild(noActivity);
            return;
        }
        
        activities.forEach(activity => {
            const item = this.createActivityItem(activity);
            activityList.appendChild(item);
        });
    }
    
    createActivityItem(activity) {
        const item = document.createElement('div');
        item.className = 'activity-item';
        
        const description = document.createElement('div');
        description.className = 'activity-description';
        description.textContent = activity.description;
        
        const time = document.createElement('div');
        time.className = 'activity-time';
        time.textContent = this.formatRelativeTime(new Date(activity.timestamp));
        
        item.appendChild(description);
        item.appendChild(time);
        
        return item;
    }
    
    formatRelativeTime(date) {
        const now = new Date();
        const diff = now - date;
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);
        
        if (minutes < 1) {
            return languageManager.translate('just_now', 'Just now');
        } else if (minutes < 60) {
            return `${minutes} ${languageManager.translate('minutes_ago', 'minutes ago')}`;
        } else if (hours < 24) {
            return `${hours} ${languageManager.translate('hours_ago', 'hours ago')}`;
        } else {
            return `${days} ${languageManager.translate('days_ago', 'days ago')}`;
        }
    }
    
    async loadSectionData(sectionId) {
        switch (sectionId) {
            case 'dashboard':
                // Already loaded in loadDashboardData
                break;
            case 'upload':
                // Upload section doesn't need additional data loading
                break;
            case 'configure':
                await this.loadConfigurationData();
                break;
            case 'metrics':
                await this.loadMetricsData();
                break;
            case 'audit':
                await this.loadAuditData();
                break;
        }
    }
    
    async loadConfigurationData() {
        try {
            const config = await this.fetchCurrentConfiguration();
            this.updateConfigurationForm(config);
        } catch (error) {
            console.error('Error loading configuration:', error);
        }
    }
    
    async fetchCurrentConfiguration() {
        // Mock data - replace with actual API call
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    roundStartDate: '2024-12-15T09:00',
                    roundEndDate: '2024-12-20T17:00',
                    rankWeight: 60,
                    preferenceWeight: 30,
                    capacityWeight: 10,
                    isSealed: false
                });
            }, 300);
        });
    }
    
    updateConfigurationForm(config) {
        const elements = {
            roundStartDate: document.getElementById('roundStartDate'),
            roundEndDate: document.getElementById('roundEndDate'),
            rankWeight: document.getElementById('rankWeight'),
            preferenceWeight: document.getElementById('preferenceWeight'),
            capacityWeight: document.getElementById('capacityWeight')
        };
        
        Object.keys(elements).forEach(key => {
            const element = elements[key];
            if (element && config[key] !== undefined) {
                element.value = config[key];
                
                // Update weight value displays
                if (key.includes('Weight')) {
                    const valueDisplay = document.getElementById(key + 'Value');
                    if (valueDisplay) {
                        valueDisplay.textContent = config[key] + '%';
                    }
                }
            }
        });
        
        // Update seal button state
        const sealBtn = document.getElementById('sealRoundBtn');
        if (sealBtn) {
            sealBtn.disabled = config.isSealed;
            if (config.isSealed) {
                sealBtn.textContent = languageManager.translate('round_sealed', 'Round Sealed');
            }
        }
    }
    
    async loadMetricsData() {
        try {
            const metrics = await this.fetchSystemMetrics();
            this.updateMetricsDisplay(metrics);
        } catch (error) {
            console.error('Error loading metrics:', error);
        }
    }
    
    async fetchSystemMetrics() {
        // Mock data - replace with actual API call
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    departmentUtilization: [
                        { department: 'Computer Science', utilization: 85 },
                        { department: 'Medicine', utilization: 98 },
                        { department: 'Engineering', utilization: 76 },
                        { department: 'Agriculture', utilization: 65 }
                    ],
                    studentDistribution: [
                        { campus: 'Main', count: 1847 },
                        { campus: 'Harar', count: 1000 }
                    ]
                });
            }, 500);
        });
    }
    
    updateMetricsDisplay(metrics) {
        // In a real implementation, this would create charts
        // For now, just update placeholder text
        const utilizationChart = document.getElementById('utilizationChart');
        const distributionChart = document.getElementById('distributionChart');
        
        if (utilizationChart) {
            utilizationChart.innerHTML = `
                <h4>${languageManager.translate('department_utilization', 'Department Utilization')}</h4>
                <div class="metrics-list">
                    ${metrics.departmentUtilization.map(item => 
                        `<div class="metric-item">
                            <span>${item.department}</span>
                            <span>${item.utilization}%</span>
                        </div>`
                    ).join('')}
                </div>
            `;
        }
        
        if (distributionChart) {
            distributionChart.innerHTML = `
                <h4>${languageManager.translate('student_distribution', 'Student Distribution')}</h4>
                <div class="metrics-list">
                    ${metrics.studentDistribution.map(item => 
                        `<div class="metric-item">
                            <span>${item.campus} Campus</span>
                            <span>${languageManager.formatNumber(item.count)}</span>
                        </div>`
                    ).join('')}
                </div>
            `;
        }
    }
    
    async loadAuditData() {
        try {
            const filters = this.getAuditFilters();
            const auditLogs = adminAuthManager.getAuditLogs(filters);
            this.updateAuditDisplay(auditLogs);
        } catch (error) {
            console.error('Error loading audit data:', error);
        }
    }
    
    getAuditFilters() {
        return {
            dateFrom: document.getElementById('auditDateFrom')?.value,
            dateTo: document.getElementById('auditDateTo')?.value,
            action: document.getElementById('auditAction')?.value
        };
    }
    
    updateAuditDisplay(auditLogs) {
        const tbody = document.getElementById('auditLogsBody');
        if (!tbody) return;
        
        tbody.innerHTML = '';
        
        if (auditLogs.length === 0) {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td colspan="5" style="text-align: center; color: var(--text-light);">
                    ${languageManager.translate('no_audit_logs', 'No audit logs found')}
                </td>
            `;
            tbody.appendChild(row);
            return;
        }
        
        auditLogs.forEach(log => {
            const row = this.createAuditRow(log);
            tbody.appendChild(row);
        });
    }
    
    createAuditRow(log) {
        const row = document.createElement('tr');
        
        const timestamp = new Date(log.timestamp);
        const formattedTime = languageManager.formatDate(timestamp, {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        
        row.innerHTML = `
            <td>${formattedTime}</td>
            <td>${log.adminUsername || 'Unknown'}</td>
            <td>${log.action}</td>
            <td>${log.description}</td>
            <td>${log.details.ipAddress || 'N/A'}</td>
        `;
        
        return row;
    }
    
    startAutoRefresh() {
        // Refresh dashboard data every 5 minutes
        this.refreshInterval = setInterval(() => {
            if (this.currentSection === 'dashboard' && !document.hidden) {
                this.loadDashboardData();
            }
        }, 5 * 60 * 1000);
    }
    
    showLoadingState(loading) {
        const dashboard = document.getElementById('dashboard');
        if (dashboard) {
            if (loading) {
                dashboard.classList.add('loading');
            } else {
                dashboard.classList.remove('loading');
            }
        }
    }
    
    updateDashboardContent() {
        // Update any dynamic content when language changes
        if (this.stats) {
            this.updateStatsDisplay(this.stats);
        }
    }
    
    showNotification(message, type = 'info') {
        if (adminAuthManager && adminAuthManager.showNotification) {
            adminAuthManager.showNotification(message, type);
        }
    }
    
    cleanup() {
        if (this.refreshInterval) {
            clearInterval(this.refreshInterval);
            this.refreshInterval = null;
        }
    }
    
    // Export data functionality
    async exportData(type) {
        try {
            let data;
            let filename;
            
            switch (type) {
                case 'stats':
                    data = this.stats;
                    filename = 'system-stats.json';
                    break;
                case 'audit':
                    data = adminAuthManager.getAuditLogs();
                    filename = 'audit-logs.json';
                    break;
                default:
                    throw new Error('Unknown export type');
            }
            
            this.downloadJSON(data, filename);
            
            adminAuthManager.logAdminAction('export', `Exported ${type} data`, {
                type: type,
                filename: filename
            });
            
        } catch (error) {
            console.error('Export error:', error);
            this.showNotification(languageManager.translate('export_error', 'Export failed'), 'error');
        }
    }
    
    downloadJSON(data, filename) {
        const blob = new Blob([JSON.stringify(data, null, 2)], {
            type: 'application/json'
        });
        
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }
}

// Initialize admin dashboard when DOM is loaded
let adminDashboard;

document.addEventListener('DOMContentLoaded', () => {
    // Only initialize on admin dashboard page
    if (document.querySelector('.admin-container')) {
        adminDashboard = new AdminDashboard();
    }
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AdminDashboard;
}