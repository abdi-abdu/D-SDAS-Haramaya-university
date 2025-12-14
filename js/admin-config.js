// Admin configuration functionality

class AdminConfig {
    constructor() {
        this.apiBaseUrl = '/api/admin';
        this.currentConfig = {};
        this.hasUnsavedChanges = false;
        
        this.init();
    }
    
    init() {
        this.bindEvents();
        this.loadCurrentConfiguration();
    }
    
    bindEvents() {
        // Save configuration button
        const saveConfigBtn = document.getElementById('saveConfigBtn');
        if (saveConfigBtn) {
            saveConfigBtn.addEventListener('click', () => {
                this.saveConfiguration();
            });
        }
        
        // Seal round button and modal
        const sealRoundBtn = document.getElementById('sealRoundBtn');
        const confirmSealRound = document.getElementById('confirmSealRound');
        const cancelSealRound = document.getElementById('cancelSealRound');
        const sealRoundModal = document.getElementById('sealRoundModal');
        
        if (sealRoundBtn) {
            sealRoundBtn.addEventListener('click', () => {
                this.showSealRoundModal();
            });
        }
        
        if (confirmSealRound) {
            confirmSealRound.addEventListener('click', () => {
                this.sealRound();
            });
        }
        
        if (cancelSealRound) {
            cancelSealRound.addEventListener('click', () => {
                this.hideSealRoundModal();
            });
        }
        
        // Close modal on background click
        if (sealRoundModal) {
            sealRoundModal.addEventListener('click', (e) => {
                if (e.target === sealRoundModal) {
                    this.hideSealRoundModal();
                }
            });
        }
        
        // Weight sliders
        const weightSliders = ['rankWeight', 'preferenceWeight', 'capacityWeight'];
        weightSliders.forEach(sliderId => {
            const slider = document.getElementById(sliderId);
            if (slider) {
                slider.addEventListener('input', (e) => {
                    this.updateWeightValue(sliderId, e.target.value);
                    this.validateWeights();
                    this.markUnsavedChanges();
                });
            }
        });
        
        // Date inputs
        const dateInputs = ['roundStartDate', 'roundEndDate'];
        dateInputs.forEach(inputId => {
            const input = document.getElementById(inputId);
            if (input) {
                input.addEventListener('change', () => {
                    this.validateDates();
                    this.markUnsavedChanges();
                });
            }
        });
        
        // Warn about unsaved changes
        window.addEventListener('beforeunload', (e) => {
            if (this.hasUnsavedChanges) {
                e.preventDefault();
                e.returnValue = languageManager.translate('unsaved_changes', 'You have unsaved changes. Are you sure you want to leave?');
            }
        });
        
        // Filter audit logs
        const filterAuditBtn = document.getElementById('filterAuditBtn');
        if (filterAuditBtn) {
            filterAuditBtn.addEventListener('click', () => {
                this.filterAuditLogs();
            });
        }
    }
    
    async loadCurrentConfiguration() {
        try {
            const config = await this.fetchCurrentConfiguration();
            this.currentConfig = config;
            this.updateConfigurationForm(config);
        } catch (error) {
            console.error('Error loading configuration:', error);
            this.showNotification(languageManager.translate('error') + ': ' + error.message, 'error');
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
                    isSealed: false,
                    roundId: 'round-2024-1',
                    lastModified: new Date().toISOString(),
                    modifiedBy: 'admin'
                });
            }, 500);
        });
    }
    
    updateConfigurationForm(config) {
        // Update date inputs
        const roundStartDate = document.getElementById('roundStartDate');
        const roundEndDate = document.getElementById('roundEndDate');
        
        if (roundStartDate && config.roundStartDate) {
            roundStartDate.value = config.roundStartDate;
        }
        if (roundEndDate && config.roundEndDate) {
            roundEndDate.value = config.roundEndDate;
        }
        
        // Update weight sliders
        const weights = ['rankWeight', 'preferenceWeight', 'capacityWeight'];
        weights.forEach(weight => {
            const slider = document.getElementById(weight);
            const valueDisplay = document.getElementById(weight + 'Value');
            
            if (slider && config[weight] !== undefined) {
                slider.value = config[weight];
            }
            if (valueDisplay) {
                valueDisplay.textContent = (config[weight] || 0) + '%';
            }
        });
        
        // Update seal button state
        const sealBtn = document.getElementById('sealRoundBtn');
        if (sealBtn) {
            sealBtn.disabled = config.isSealed;
            if (config.isSealed) {
                sealBtn.textContent = languageManager.translate('round_sealed', 'Round Sealed');
                sealBtn.classList.add('sealed');
            }
        }
        
        this.hasUnsavedChanges = false;
    }
    
    updateWeightValue(sliderId, value) {
        const valueDisplay = document.getElementById(sliderId + 'Value');
        if (valueDisplay) {
            valueDisplay.textContent = value + '%';
        }
    }
    
    validateWeights() {
        const rankWeight = parseInt(document.getElementById('rankWeight')?.value || 0);
        const preferenceWeight = parseInt(document.getElementById('preferenceWeight')?.value || 0);
        const capacityWeight = parseInt(document.getElementById('capacityWeight')?.value || 0);
        
        const total = rankWeight + preferenceWeight + capacityWeight;
        
        // Show warning if weights don't add up to 100%
        const warningEl = document.getElementById('weightWarning');
        if (!warningEl) {
            const warning = document.createElement('div');
            warning.id = 'weightWarning';
            warning.className = 'weight-warning';
            warning.style.cssText = 'color: var(--warning-color); font-size: 0.875rem; margin-top: 0.5rem;';
            
            const weightsContainer = document.querySelector('.algorithm-weights');
            if (weightsContainer) {
                weightsContainer.appendChild(warning);
            }
        }
        
        const warning = document.getElementById('weightWarning');
        if (warning) {
            if (total !== 100) {
                warning.textContent = languageManager.translate('weight_total_warning', `Warning: Weights total ${total}% (should be 100%)`);
                warning.style.display = 'block';
            } else {
                warning.style.display = 'none';
            }
        }
        
        return total === 100;
    }
    
    validateDates() {
        const startDate = document.getElementById('roundStartDate')?.value;
        const endDate = document.getElementById('roundEndDate')?.value;
        
        if (!startDate || !endDate) return true;
        
        const start = new Date(startDate);
        const end = new Date(endDate);
        const now = new Date();
        
        let isValid = true;
        let errorMessage = '';
        
        // Check if start date is in the past
        if (start < now) {
            errorMessage = languageManager.translate('start_date_past', 'Start date cannot be in the past');
            isValid = false;
        }
        
        // Check if end date is after start date
        if (end <= start) {
            errorMessage = languageManager.translate('end_date_before_start', 'End date must be after start date');
            isValid = false;
        }
        
        // Check minimum duration (at least 1 hour)
        const duration = end - start;
        const minDuration = 60 * 60 * 1000; // 1 hour
        if (duration < minDuration) {
            errorMessage = languageManager.translate('minimum_duration', 'Round must be at least 1 hour long');
            isValid = false;
        }
        
        // Show/hide error message
        let errorEl = document.getElementById('dateError');
        if (!errorEl) {
            errorEl = document.createElement('div');
            errorEl.id = 'dateError';
            errorEl.className = 'error-message';
            errorEl.style.cssText = 'color: var(--danger-color); font-size: 0.875rem; margin-top: 0.5rem;';
            
            const endDateInput = document.getElementById('roundEndDate');
            if (endDateInput && endDateInput.parentNode) {
                endDateInput.parentNode.appendChild(errorEl);
            }
        }
        
        if (isValid) {
            errorEl.style.display = 'none';
        } else {
            errorEl.textContent = errorMessage;
            errorEl.style.display = 'block';
        }
        
        return isValid;
    }
    
    markUnsavedChanges() {
        this.hasUnsavedChanges = true;
        
        // Visual indicator
        const saveBtn = document.getElementById('saveConfigBtn');
        if (saveBtn) {
            saveBtn.classList.add('has-changes');
            saveBtn.textContent = languageManager.translate('save_changes', 'Save Changes *');
        }
    }
    
    async saveConfiguration() {
        // Validate before saving
        if (!this.validateDates() || !this.validateWeights()) {
            this.showNotification(languageManager.translate('validation_failed', 'Please fix validation errors before saving'), 'error');
            return;
        }
        
        const config = this.getConfigurationFromForm();
        
        try {
            this.setLoadingState(true);
            
            const response = await this.submitConfiguration(config);
            
            if (response.success) {
                this.currentConfig = config;
                this.hasUnsavedChanges = false;
                this.updateSaveButtonState();
                this.showNotification(languageManager.translate('config_saved'), 'success');
                
                // Log the configuration change
                adminAuthManager.logAdminAction('configuration', 'Configuration updated', {
                    changes: this.getConfigChanges(this.currentConfig, config),
                    timestamp: new Date().toISOString()
                });
                
            } else {
                throw new Error(response.message || 'Save failed');
            }
            
        } catch (error) {
            console.error('Error saving configuration:', error);
            this.showNotification(languageManager.translate('error') + ': ' + error.message, 'error');
        } finally {
            this.setLoadingState(false);
        }
    }
    
    getConfigurationFromForm() {
        return {
            roundStartDate: document.getElementById('roundStartDate')?.value,
            roundEndDate: document.getElementById('roundEndDate')?.value,
            rankWeight: parseInt(document.getElementById('rankWeight')?.value || 0),
            preferenceWeight: parseInt(document.getElementById('preferenceWeight')?.value || 0),
            capacityWeight: parseInt(document.getElementById('capacityWeight')?.value || 0),
            lastModified: new Date().toISOString(),
            modifiedBy: adminAuthManager.getCurrentAdmin()?.username || 'unknown'
        };
    }
    
    async submitConfiguration(config) {
        // Mock API call - replace with actual implementation
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    success: true,
                    message: 'Configuration saved successfully'
                });
            }, 1000);
        });
    }
    
    getConfigChanges(oldConfig, newConfig) {
        const changes = {};
        
        Object.keys(newConfig).forEach(key => {
            if (oldConfig[key] !== newConfig[key]) {
                changes[key] = {
                    from: oldConfig[key],
                    to: newConfig[key]
                };
            }
        });
        
        return changes;
    }
    
    updateSaveButtonState() {
        const saveBtn = document.getElementById('saveConfigBtn');
        if (saveBtn) {
            saveBtn.classList.remove('has-changes');
            saveBtn.textContent = languageManager.translate('save_configuration', 'Save Configuration');
        }
    }
    
    setLoadingState(loading) {
        const saveBtn = document.getElementById('saveConfigBtn');
        
        if (loading) {
            if (saveBtn) {
                saveBtn.disabled = true;
                saveBtn.innerHTML = '<span class="spinner"></span> ' + languageManager.translate('saving', 'Saving...');
            }
        } else {
            if (saveBtn) {
                saveBtn.disabled = false;
                this.updateSaveButtonState();
            }
        }
    }
    
    showSealRoundModal() {
        const modal = document.getElementById('sealRoundModal');
        if (modal) {
            modal.style.display = 'block';
        }
    }
    
    hideSealRoundModal() {
        const modal = document.getElementById('sealRoundModal');
        if (modal) {
            modal.style.display = 'none';
        }
    }
    
    async sealRound() {
        try {
            const confirmBtn = document.getElementById('confirmSealRound');
            if (confirmBtn) {
                confirmBtn.disabled = true;
                confirmBtn.innerHTML = '<span class="spinner"></span> ' + languageManager.translate('sealing', 'Sealing...');
            }
            
            const response = await this.submitSealRound();
            
            if (response.success) {
                this.hideSealRoundModal();
                this.currentConfig.isSealed = true;
                this.updateSealButtonState();
                this.showNotification(languageManager.translate('round_sealed'), 'success');
                
                // Log the seal action
                adminAuthManager.logAdminAction('seal_round', 'Allocation round sealed', {
                    roundId: this.currentConfig.roundId,
                    timestamp: new Date().toISOString()
                });
                
            } else {
                throw new Error(response.message || 'Seal failed');
            }
            
        } catch (error) {
            console.error('Error sealing round:', error);
            this.showNotification(languageManager.translate('error') + ': ' + error.message, 'error');
        } finally {
            const confirmBtn = document.getElementById('confirmSealRound');
            if (confirmBtn) {
                confirmBtn.disabled = false;
                confirmBtn.textContent = languageManager.translate('confirm_seal', 'Confirm Seal');
            }
        }
    }
    
    async submitSealRound() {
        // Mock API call - replace with actual implementation
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    success: true,
                    message: 'Round sealed successfully'
                });
            }, 2000);
        });
    }
    
    updateSealButtonState() {
        const sealBtn = document.getElementById('sealRoundBtn');
        if (sealBtn) {
            sealBtn.disabled = true;
            sealBtn.textContent = languageManager.translate('round_sealed', 'Round Sealed');
            sealBtn.classList.add('sealed');
        }
    }
    
    filterAuditLogs() {
        const filters = {
            dateFrom: document.getElementById('auditDateFrom')?.value,
            dateTo: document.getElementById('auditDateTo')?.value,
            action: document.getElementById('auditAction')?.value
        };
        
        // Get filtered logs
        const auditLogs = adminAuthManager.getAuditLogs(filters);
        
        // Update display
        this.updateAuditDisplay(auditLogs);
        
        // Log the filter action
        adminAuthManager.logAdminAction('audit_filter', 'Filtered audit logs', {
            filters: filters,
            resultCount: auditLogs.length
        });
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
            <td><span class="action-badge action-${log.action}">${log.action}</span></td>
            <td>${log.description}</td>
            <td>${log.details?.ipAddress || 'N/A'}</td>
        `;
        
        return row;
    }
    
    showNotification(message, type = 'info') {
        if (adminAuthManager && adminAuthManager.showNotification) {
            adminAuthManager.showNotification(message, type);
        }
    }
    
    // Method to export configuration
    exportConfiguration() {
        const config = {
            ...this.currentConfig,
            exportedAt: new Date().toISOString(),
            exportedBy: adminAuthManager.getCurrentAdmin()?.username
        };
        
        const blob = new Blob([JSON.stringify(config, null, 2)], {
            type: 'application/json'
        });
        
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `dsdas-config-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        adminAuthManager.logAdminAction('export', 'Configuration exported', {
            filename: a.download
        });
    }
    
    // Method to import configuration
    importConfiguration(file) {
        const reader = new FileReader();
        
        reader.onload = (e) => {
            try {
                const config = JSON.parse(e.target.result);
                
                // Validate imported configuration
                if (this.validateImportedConfig(config)) {
                    this.updateConfigurationForm(config);
                    this.markUnsavedChanges();
                    this.showNotification(languageManager.translate('config_imported', 'Configuration imported successfully'), 'success');
                    
                    adminAuthManager.logAdminAction('import', 'Configuration imported', {
                        filename: file.name
                    });
                } else {
                    throw new Error('Invalid configuration format');
                }
                
            } catch (error) {
                console.error('Import error:', error);
                this.showNotification(languageManager.translate('import_error', 'Error importing configuration'), 'error');
            }
        };
        
        reader.readAsText(file);
    }
    
    validateImportedConfig(config) {
        const requiredFields = ['roundStartDate', 'roundEndDate', 'rankWeight', 'preferenceWeight', 'capacityWeight'];
        return requiredFields.every(field => config.hasOwnProperty(field));
    }
}

// Initialize admin config when DOM is loaded
let adminConfig;

document.addEventListener('DOMContentLoaded', () => {
    // Only initialize on admin dashboard page
    if (document.getElementById('saveConfigBtn')) {
        adminConfig = new AdminConfig();
    }
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AdminConfig;
}