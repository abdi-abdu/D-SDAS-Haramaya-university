// Student dashboard functionality

class StudentDashboard {
    constructor() {
        this.apiBaseUrl = '/api';
        this.studentData = null;
        this.departments = [];
        this.selectedDepartment = null;
        this.cooldownTimer = null;
        this.cooldownEndTime = null;
        
        this.init();
    }
    
    init() {
        // Check authentication
        if (!authManager.isAuthenticated()) {
            authManager.redirectToLogin();
            return;
        }
        
        this.loadStudentData();
        this.bindEvents();
        this.loadDepartments();
        this.checkExistingChoice();
    }
    
    bindEvents() {
        // Logout button - ensure it's properly bound
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn && authManager) {
            logoutBtn.addEventListener('click', (e) => {
                console.log('Logout button clicked from dashboard');
                authManager.handleLogout(e);
            });
        }
        
        // Campus selector
        const campusSelector = document.getElementById('campusSelector');
        if (campusSelector) {
            campusSelector.addEventListener('change', (e) => {
                this.handleCampusChange(e.target.value);
            });
        }
        
        // Filters
        const campusFilter = document.getElementById('campusFilter');
        const collegeFilter = document.getElementById('collegeFilter');
        const searchDepartment = document.getElementById('searchDepartment');
        
        if (campusFilter) {
            campusFilter.addEventListener('change', () => this.filterDepartments());
        }
        if (collegeFilter) {
            collegeFilter.addEventListener('change', () => this.filterDepartments());
        }
        if (searchDepartment) {
            searchDepartment.addEventListener('input', () => this.filterDepartments());
        }
        
        // Binding choice
        const submitChoiceBtn = document.getElementById('submitChoiceBtn');
        if (submitChoiceBtn) {
            submitChoiceBtn.addEventListener('click', () => this.showConfirmationModal());
        }
        
        // Modal events
        const confirmChoice = document.getElementById('confirmChoice');
        const cancelChoice = document.getElementById('cancelChoice');
        
        if (confirmChoice) {
            confirmChoice.addEventListener('click', () => this.submitBindingChoice());
        }
        if (cancelChoice) {
            cancelChoice.addEventListener('click', () => this.hideConfirmationModal());
        }
        
        // Close modal on background click
        const modal = document.getElementById('confirmationModal');
        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.hideConfirmationModal();
                }
            });
        }
        
        // Language change event
        document.addEventListener('languageChanged', () => {
            this.updateDepartmentDisplay();
        });
    }
    
    async loadStudentData() {
        const user = authManager.getCurrentUser();
        if (!user) return;
        
        try {
            // Update UI with user data
            const studentNameEl = document.getElementById('studentName');
            const admissionRankEl = document.getElementById('admissionRank');
            const campusSelector = document.getElementById('campusSelector');
            
            if (studentNameEl) {
                studentNameEl.textContent = user.name || 'Loading...';
            }
            if (admissionRankEl) {
                admissionRankEl.textContent = user.admissionRank || 'Loading...';
            }
            if (campusSelector) {
                campusSelector.value = user.campus || 'main';
            }
            
            // In a real implementation, you would fetch additional student data from the API
            this.studentData = user;
            
        } catch (error) {
            console.error('Error loading student data:', error);
            this.showNotification(languageManager.translate('error') + ': ' + error.message, 'error');
        }
    }
    
    async loadDepartments() {
        try {
            // Placeholder for API call to load departments
            const departments = await this.fetchDepartments();
            this.departments = departments;
            
            this.populateCollegeFilter();
            this.updateDepartmentDisplay();
            this.populateDepartmentSelector();
            
        } catch (error) {
            console.error('Error loading departments:', error);
            this.showNotification(languageManager.translate('error') + ': ' + error.message, 'error');
        }
    }
    
    async fetchDepartments() {
        // Mock data - replace with actual API call
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve([
                    {
                        id: 'cs',
                        name: 'Computer Science',
                        nameAm: 'የኮምፒውተር ሳይንስ',
                        college: 'Computing and Informatics',
                        collegeAm: 'የኮምፒውቲንግ እና ኢንፎርማቲክስ',
                        campus: 'main',
                        capacity: 120,
                        enrolled: 95,
                        probability: 78,
                        status: 'high'
                    },
                    {
                        id: 'ee',
                        name: 'Electrical Engineering',
                        nameAm: 'የኤሌክትሪክ ምህንድስና',
                        college: 'Engineering and Technology',
                        collegeAm: 'የምህንድስና እና ቴክኖሎጂ',
                        campus: 'main',
                        capacity: 100,
                        enrolled: 88,
                        probability: 45,
                        status: 'medium'
                    },
                    {
                        id: 'med',
                        name: 'Medicine',
                        nameAm: 'ሕክምና',
                        college: 'Health Sciences',
                        collegeAm: 'የጤና ሳይንስ',
                        campus: 'main',
                        capacity: 80,
                        enrolled: 79,
                        probability: 15,
                        status: 'low'
                    },
                    {
                        id: 'agr',
                        name: 'Agriculture',
                        nameAm: 'ግብርና',
                        college: 'Agriculture and Environmental Sciences',
                        collegeAm: 'የግብርና እና የአካባቢ ሳይንስ',
                        campus: 'main',
                        capacity: 150,
                        enrolled: 120,
                        probability: 65,
                        status: 'high'
                    },
                    {
                        id: 'bus',
                        name: 'Business Administration',
                        nameAm: 'የንግድ አስተዳደር',
                        college: 'Business and Economics',
                        collegeAm: 'የንግድ እና ኢኮኖሚክስ',
                        campus: 'harar',
                        capacity: 90,
                        enrolled: 75,
                        probability: 55,
                        status: 'medium'
                    }
                ]);
            }, 500);
        });
    }
    
    populateCollegeFilter() {
        const collegeFilter = document.getElementById('collegeFilter');
        if (!collegeFilter) return;
        
        // Get unique colleges
        const colleges = [...new Set(this.departments.map(dept => dept.college))];
        
        // Clear existing options (except "All Colleges")
        while (collegeFilter.children.length > 1) {
            collegeFilter.removeChild(collegeFilter.lastChild);
        }
        
        // Add college options
        colleges.forEach(college => {
            const option = document.createElement('option');
            option.value = college;
            option.textContent = college;
            collegeFilter.appendChild(option);
        });
    }
    
    populateDepartmentSelector() {
        const selector = document.getElementById('selectedDepartment');
        if (!selector) return;
        
        // Clear existing options (except placeholder)
        while (selector.children.length > 1) {
            selector.removeChild(selector.lastChild);
        }
        
        // Add department options
        this.departments.forEach(dept => {
            const option = document.createElement('option');
            option.value = dept.id;
            const deptName = languageManager.getCurrentLanguage() === 'am' ? dept.nameAm : dept.name;
            option.textContent = deptName;
            selector.appendChild(option);
        });
    }
    
    updateDepartmentDisplay() {
        const container = document.getElementById('departmentsGrid');
        if (!container) return;
        
        const filteredDepartments = this.getFilteredDepartments();
        
        container.innerHTML = '';
        
        if (filteredDepartments.length === 0) {
            const noResults = document.createElement('div');
            noResults.className = 'no-results';
            noResults.textContent = languageManager.translate('no_departments_found', 'No departments found matching your criteria.');
            container.appendChild(noResults);
            return;
        }
        
        filteredDepartments.forEach(dept => {
            const card = this.createDepartmentCard(dept);
            container.appendChild(card);
        });
    }
    
    createDepartmentCard(dept) {
        const card = document.createElement('div');
        card.className = 'department-card';
        card.dataset.deptId = dept.id;
        
        const currentLang = languageManager.getCurrentLanguage();
        const deptName = currentLang === 'am' ? dept.nameAm : dept.name;
        const collegeName = currentLang === 'am' ? dept.collegeAm : dept.college;
        const campusName = dept.campus === 'main' ? 
            (currentLang === 'am' ? 'ዋና ካምፓስ' : 'Main Campus') :
            (currentLang === 'am' ? 'ሐረር ካምፓስ' : 'Harar Campus');
        
        card.innerHTML = `
            <h3>${deptName}</h3>
            <div class="department-info">
                <p><strong>${languageManager.translate('college', 'College')}:</strong> ${collegeName}</p>
                <p><strong>${languageManager.translate('campus', 'Campus')}:</strong> ${campusName}</p>
                <p><strong>${languageManager.translate('capacity', 'Capacity')}:</strong> ${dept.enrolled}/${dept.capacity}</p>
            </div>
            <div class="probability-section">
                <div class="probability-label">
                    <span>${languageManager.translate('probability', 'Probability')}:</span>
                    <span class="probability-value status-${dept.status}">${dept.probability}%</span>
                </div>
                <div class="probability-bar">
                    <div class="probability-fill ${dept.status}" style="width: ${dept.probability}%"></div>
                </div>
                <div class="status-indicator">
                    <span class="status-${dept.status}">
                        ${this.getStatusText(dept.status)}
                    </span>
                </div>
            </div>
        `;
        
        return card;
    }
    
    getStatusText(status) {
        const statusTexts = {
            high: languageManager.translate('high_chance'),
            medium: languageManager.translate('borderline'),
            low: languageManager.translate('unlikely')
        };
        return statusTexts[status] || status;
    }
    
    getFilteredDepartments() {
        const campusFilter = document.getElementById('campusFilter')?.value || 'all';
        const collegeFilter = document.getElementById('collegeFilter')?.value || 'all';
        const searchTerm = document.getElementById('searchDepartment')?.value.toLowerCase() || '';
        
        return this.departments.filter(dept => {
            const matchesCampus = campusFilter === 'all' || dept.campus === campusFilter;
            const matchesCollege = collegeFilter === 'all' || dept.college === collegeFilter;
            const matchesSearch = searchTerm === '' || 
                dept.name.toLowerCase().includes(searchTerm) ||
                dept.nameAm.includes(searchTerm) ||
                dept.college.toLowerCase().includes(searchTerm);
            
            return matchesCampus && matchesCollege && matchesSearch;
        });
    }
    
    filterDepartments() {
        this.updateDepartmentDisplay();
    }
    
    handleCampusChange(campus) {
        // Update student data
        if (this.studentData) {
            this.studentData.campus = campus;
        }
        
        // Filter departments by campus
        this.filterDepartments();
        
        // In a real implementation, you might want to save this preference
        // await this.updateStudentPreferences({ campus });
    }
    
    showConfirmationModal() {
        const selectedDeptId = document.getElementById('selectedDepartment')?.value;
        if (!selectedDeptId) {
            this.showNotification(languageManager.translate('select_department_first', 'Please select a department first.'), 'warning');
            return;
        }
        
        const department = this.departments.find(d => d.id === selectedDeptId);
        if (!department) return;
        
        const modal = document.getElementById('confirmationModal');
        const deptInfo = document.getElementById('selectedDeptInfo');
        
        if (deptInfo) {
            const currentLang = languageManager.getCurrentLanguage();
            const deptName = currentLang === 'am' ? department.nameAm : department.name;
            const collegeName = currentLang === 'am' ? department.collegeAm : department.college;
            
            deptInfo.innerHTML = `
                <h4>${deptName}</h4>
                <p><strong>${languageManager.translate('college')}:</strong> ${collegeName}</p>
                <p><strong>${languageManager.translate('probability')}:</strong> <span class="status-${department.status}">${department.probability}%</span></p>
                <p><strong>${languageManager.translate('status')}:</strong> <span class="status-${department.status}">${this.getStatusText(department.status)}</span></p>
            `;
        }
        
        if (modal) {
            modal.style.display = 'block';
        }
        
        this.selectedDepartment = department;
    }
    
    hideConfirmationModal() {
        const modal = document.getElementById('confirmationModal');
        if (modal) {
            modal.style.display = 'none';
        }
        this.selectedDepartment = null;
    }
    
    async submitBindingChoice() {
        if (!this.selectedDepartment) return;
        
        try {
            // Show loading state
            const confirmBtn = document.getElementById('confirmChoice');
            if (confirmBtn) {
                confirmBtn.disabled = true;
                confirmBtn.innerHTML = '<span class="spinner"></span> ' + languageManager.translate('submitting', 'Submitting...');
            }
            
            // Simulate API call
            const response = await this.submitChoice(this.selectedDepartment.id);
            
            if (response.success) {
                this.hideConfirmationModal();
                this.showChoiceSubmitted();
                this.startCooldownTimer();
                this.showNotification(languageManager.translate('choice_submitted'), 'success');
            } else {
                throw new Error(response.message || 'Submission failed');
            }
            
        } catch (error) {
            console.error('Error submitting choice:', error);
            this.showNotification(languageManager.translate('error') + ': ' + error.message, 'error');
        } finally {
            const confirmBtn = document.getElementById('confirmChoice');
            if (confirmBtn) {
                confirmBtn.disabled = false;
                confirmBtn.textContent = languageManager.translate('confirm');
            }
        }
    }
    
    async submitChoice(departmentId) {
        // Mock API call - replace with actual implementation
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    success: true,
                    cooldownEndTime: Date.now() + (30 * 60 * 1000) // 30 minutes from now
                });
            }, 1000);
        });
    }
    
    showChoiceSubmitted() {
        const choiceForm = document.getElementById('choiceForm');
        const choiceStatus = document.getElementById('choiceStatus');
        
        if (choiceForm) {
            choiceForm.style.display = 'none';
        }
        if (choiceStatus) {
            choiceStatus.style.display = 'block';
        }
    }
    
    startCooldownTimer() {
        this.cooldownEndTime = Date.now() + (30 * 60 * 1000); // 30 minutes
        this.updateCooldownDisplay();
        
        this.cooldownTimer = setInterval(() => {
            this.updateCooldownDisplay();
        }, 1000);
    }
    
    updateCooldownDisplay() {
        const cooldownEl = document.getElementById('cooldownTimer');
        if (!cooldownEl || !this.cooldownEndTime) return;
        
        const remaining = this.cooldownEndTime - Date.now();
        
        if (remaining <= 0) {
            this.endCooldown();
            return;
        }
        
        const minutes = Math.floor(remaining / 60000);
        const seconds = Math.floor((remaining % 60000) / 1000);
        
        cooldownEl.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
    
    endCooldown() {
        if (this.cooldownTimer) {
            clearInterval(this.cooldownTimer);
            this.cooldownTimer = null;
        }
        
        const choiceForm = document.getElementById('choiceForm');
        const choiceStatus = document.getElementById('choiceStatus');
        
        if (choiceForm) {
            choiceForm.style.display = 'block';
        }
        if (choiceStatus) {
            choiceStatus.style.display = 'none';
        }
        
        this.showNotification(languageManager.translate('can_change_choice', 'You can now change your department choice.'), 'info');
    }
    
    async checkExistingChoice() {
        try {
            // Check if student has already made a choice
            // This would be an API call in a real implementation
            const hasChoice = false; // Mock data
            
            if (hasChoice) {
                this.showChoiceSubmitted();
                // Start cooldown if still active
                // this.startCooldownTimer();
            }
        } catch (error) {
            console.error('Error checking existing choice:', error);
        }
    }
    
    showNotification(message, type = 'info') {
        // Reuse the notification system from auth.js
        if (authManager && authManager.showNotification) {
            authManager.showNotification(message, type);
        }
    }
}

// Initialize dashboard when DOM is loaded
let studentDashboard;

document.addEventListener('DOMContentLoaded', () => {
    studentDashboard = new StudentDashboard();
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = StudentDashboard;
}