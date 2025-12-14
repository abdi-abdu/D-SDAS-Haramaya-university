// Admin file upload functionality

class AdminUpload {
    constructor() {
        this.apiBaseUrl = '/api/admin';
        this.maxFileSize = 10 * 1024 * 1024; // 10MB
        this.allowedTypes = ['csv', 'xlsx'];
        this.uploadQueue = [];
        this.isUploading = false;
        
        this.init();
    }
    
    init() {
        this.bindEvents();
    }
    
    bindEvents() {
        const uploadArea = document.getElementById('uploadArea');
        const fileInput = document.getElementById('fileInput');
        
        if (uploadArea && fileInput) {
            // Click to browse
            uploadArea.addEventListener('click', () => {
                fileInput.click();
            });
            
            // Drag and drop events
            uploadArea.addEventListener('dragover', (e) => {
                e.preventDefault();
                uploadArea.classList.add('dragover');
            });
            
            uploadArea.addEventListener('dragleave', (e) => {
                e.preventDefault();
                uploadArea.classList.remove('dragover');
            });
            
            uploadArea.addEventListener('drop', (e) => {
                e.preventDefault();
                uploadArea.classList.remove('dragover');
                
                const files = Array.from(e.dataTransfer.files);
                this.handleFiles(files);
            });
            
            // File input change
            fileInput.addEventListener('change', (e) => {
                const files = Array.from(e.target.files);
                this.handleFiles(files);
            });
        }
        
        // Language change event
        document.addEventListener('languageChanged', () => {
            this.updateUploadLabels();
        });
    }
    
    handleFiles(files) {
        if (this.isUploading) {
            this.showNotification(languageManager.translate('upload_in_progress', 'Upload already in progress'), 'warning');
            return;
        }
        
        // Validate files
        const validFiles = [];
        const errors = [];
        
        files.forEach(file => {
            const validation = this.validateFile(file);
            if (validation.valid) {
                validFiles.push(file);
            } else {
                errors.push(`${file.name}: ${validation.error}`);
            }
        });
        
        // Show validation errors
        if (errors.length > 0) {
            this.showValidationErrors(errors);
        }
        
        // Process valid files
        if (validFiles.length > 0) {
            this.uploadQueue = validFiles;
            this.startUpload();
        }
    }
    
    validateFile(file) {
        // Check file type
        const extension = file.name.split('.').pop().toLowerCase();
        if (!this.allowedTypes.includes(extension)) {
            return {
                valid: false,
                error: languageManager.translate('invalid_file_type')
            };
        }
        
        // Check file size
        if (file.size > this.maxFileSize) {
            return {
                valid: false,
                error: languageManager.translate('file_too_large')
            };
        }
        
        // Check if file is empty
        if (file.size === 0) {
            return {
                valid: false,
                error: languageManager.translate('empty_file', 'File is empty')
            };
        }
        
        return { valid: true };
    }
    
    showValidationErrors(errors) {
        const errorList = errors.map(error => `• ${error}`).join('\n');
        this.showNotification(
            languageManager.translate('validation_errors', 'Validation errors:') + '\n' + errorList,
            'error'
        );
    }
    
    async startUpload() {
        if (this.uploadQueue.length === 0) return;
        
        this.isUploading = true;
        this.showUploadProgress(true);
        
        try {
            const results = [];
            
            for (let i = 0; i < this.uploadQueue.length; i++) {
                const file = this.uploadQueue[i];
                const progress = ((i + 1) / this.uploadQueue.length) * 100;
                
                this.updateProgress(progress, `Uploading ${file.name}...`);
                
                const result = await this.uploadFile(file);
                results.push({ file: file.name, result });
                
                // Small delay between uploads
                await new Promise(resolve => setTimeout(resolve, 500));
            }
            
            this.showUploadResults(results);
            this.logUploadActivity(results);
            
        } catch (error) {
            console.error('Upload error:', error);
            this.showNotification(languageManager.translate('upload_error'), 'error');
        } finally {
            this.isUploading = false;
            this.uploadQueue = [];
            this.hideUploadProgress();
        }
    }
    
    async uploadFile(file) {
        // Mock upload - replace with actual API call
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                // Simulate random success/failure for demo
                const success = Math.random() > 0.1; // 90% success rate
                
                if (success) {
                    resolve({
                        success: true,
                        message: 'File uploaded successfully',
                        recordsProcessed: Math.floor(Math.random() * 1000) + 100,
                        recordsValid: Math.floor(Math.random() * 900) + 90,
                        recordsInvalid: Math.floor(Math.random() * 10)
                    });
                } else {
                    reject(new Error('Upload failed'));
                }
            }, 1000 + Math.random() * 2000); // 1-3 second delay
        });
        
        /* Actual implementation would look like:
        const formData = new FormData();
        formData.append('file', file);
        formData.append('type', 'placement_data');
        
        const response = await fetch(`${this.apiBaseUrl}/upload`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${adminAuthManager.getCurrentAdmin()?.token}`
            },
            body: formData
        });
        
        if (!response.ok) {
            throw new Error(`Upload failed: ${response.statusText}`);
        }
        
        return await response.json();
        */
    }
    
    showUploadProgress(show) {
        const progressSection = document.getElementById('uploadProgress');
        if (progressSection) {
            progressSection.style.display = show ? 'block' : 'none';
        }
    }
    
    updateProgress(percentage, text) {
        const progressFill = document.getElementById('progressFill');
        const progressText = document.getElementById('progressText');
        
        if (progressFill) {
            progressFill.style.width = `${percentage}%`;
        }
        
        if (progressText) {
            progressText.textContent = text;
        }
    }
    
    hideUploadProgress() {
        setTimeout(() => {
            this.showUploadProgress(false);
        }, 2000); // Hide after 2 seconds
    }
    
    showUploadResults(results) {
        const resultsSection = document.getElementById('uploadResults');
        const resultsContent = document.getElementById('resultsContent');
        
        if (!resultsSection || !resultsContent) return;
        
        let html = '<div class="upload-summary">';
        
        const successful = results.filter(r => r.result.success).length;
        const failed = results.length - successful;
        
        html += `<h5>${languageManager.translate('upload_summary', 'Upload Summary')}</h5>`;
        html += `<p><strong>${languageManager.translate('successful', 'Successful')}:</strong> ${successful}</p>`;
        html += `<p><strong>${languageManager.translate('failed', 'Failed')}:</strong> ${failed}</p>`;
        html += '</div>';
        
        html += '<div class="file-results">';
        results.forEach(({ file, result }) => {
            const statusClass = result.success ? 'success' : 'error';
            const statusIcon = result.success ? '✓' : '✗';
            
            html += `<div class="file-result ${statusClass}">`;
            html += `<div class="file-name">${statusIcon} ${file}</div>`;
            
            if (result.success) {
                html += `<div class="file-details">`;
                html += `<span>${languageManager.translate('records_processed', 'Records processed')}: ${result.recordsProcessed}</span>`;
                html += `<span>${languageManager.translate('valid_records', 'Valid')}: ${result.recordsValid}</span>`;
                if (result.recordsInvalid > 0) {
                    html += `<span>${languageManager.translate('invalid_records', 'Invalid')}: ${result.recordsInvalid}</span>`;
                }
                html += `</div>`;
            } else {
                html += `<div class="file-error">${result.message || 'Upload failed'}</div>`;
            }
            
            html += '</div>';
        });
        html += '</div>';
        
        resultsContent.innerHTML = html;
        resultsSection.style.display = 'block';
        
        // Show success notification
        if (successful > 0) {
            this.showNotification(
                languageManager.translate('upload_success') + ` (${successful}/${results.length})`,
                'success'
            );
        }
    }
    
    logUploadActivity(results) {
        const successful = results.filter(r => r.result.success).length;
        const totalRecords = results
            .filter(r => r.result.success)
            .reduce((sum, r) => sum + (r.result.recordsProcessed || 0), 0);
        
        adminAuthManager.logAdminAction('upload', 'File upload completed', {
            filesUploaded: results.length,
            filesSuccessful: successful,
            totalRecords: totalRecords,
            timestamp: new Date().toISOString()
        });
    }
    
    updateUploadLabels() {
        // Update any dynamic labels when language changes
        const uploadArea = document.getElementById('uploadArea');
        if (uploadArea) {
            const h3 = uploadArea.querySelector('h3');
            const p = uploadArea.querySelector('p');
            
            if (h3) {
                h3.textContent = languageManager.translate('drop_files_here', 'Drop files here or click to browse');
            }
            if (p) {
                p.textContent = languageManager.translate('accepted_formats', 'Accepted formats: CSV, Excel (.xlsx)');
            }
        }
    }
    
    showNotification(message, type = 'info') {
        if (adminAuthManager && adminAuthManager.showNotification) {
            adminAuthManager.showNotification(message, type);
        }
    }
    
    // Method to clear upload results
    clearResults() {
        const resultsSection = document.getElementById('uploadResults');
        if (resultsSection) {
            resultsSection.style.display = 'none';
        }
        
        // Reset file input
        const fileInput = document.getElementById('fileInput');
        if (fileInput) {
            fileInput.value = '';
        }
    }
    
    // Method to download sample template
    downloadTemplate(type = 'student_data') {
        const templates = {
            student_data: {
                filename: 'student_data_template.csv',
                headers: ['student_id', 'name', 'admission_rank', 'campus', 'preferences'],
                sampleData: [
                    ['ST001', 'John Doe', '1234', 'main', 'CS,EE,MED'],
                    ['ST002', 'Jane Smith', '1235', 'harar', 'BUS,AGR,CS']
                ]
            },
            department_data: {
                filename: 'department_data_template.csv',
                headers: ['department_id', 'name', 'college', 'campus', 'capacity'],
                sampleData: [
                    ['CS', 'Computer Science', 'Computing and Informatics', 'main', '120'],
                    ['EE', 'Electrical Engineering', 'Engineering and Technology', 'main', '100']
                ]
            }
        };
        
        const template = templates[type];
        if (!template) return;
        
        // Create CSV content
        const csvContent = [
            template.headers.join(','),
            ...template.sampleData.map(row => row.join(','))
        ].join('\n');
        
        // Download file
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = template.filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        adminAuthManager.logAdminAction('download', `Downloaded ${type} template`, {
            filename: template.filename
        });
    }
    
    // Method to validate CSV format before upload
    async validateCSVFormat(file) {
        return new Promise((resolve) => {
            const reader = new FileReader();
            
            reader.onload = (e) => {
                try {
                    const csv = e.target.result;
                    const lines = csv.split('\n');
                    
                    if (lines.length < 2) {
                        resolve({
                            valid: false,
                            error: languageManager.translate('csv_no_data', 'CSV file contains no data')
                        });
                        return;
                    }
                    
                    const headers = lines[0].split(',').map(h => h.trim());
                    const requiredHeaders = ['student_id', 'name', 'admission_rank'];
                    
                    const missingHeaders = requiredHeaders.filter(h => !headers.includes(h));
                    
                    if (missingHeaders.length > 0) {
                        resolve({
                            valid: false,
                            error: `Missing required headers: ${missingHeaders.join(', ')}`
                        });
                        return;
                    }
                    
                    resolve({ valid: true });
                    
                } catch (error) {
                    resolve({
                        valid: false,
                        error: languageManager.translate('csv_parse_error', 'Error parsing CSV file')
                    });
                }
            };
            
            reader.onerror = () => {
                resolve({
                    valid: false,
                    error: languageManager.translate('file_read_error', 'Error reading file')
                });
            };
            
            reader.readAsText(file);
        });
    }
}

// Initialize admin upload when DOM is loaded
let adminUpload;

document.addEventListener('DOMContentLoaded', () => {
    // Only initialize on admin dashboard page
    if (document.getElementById('uploadArea')) {
        adminUpload = new AdminUpload();
    }
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AdminUpload;
}