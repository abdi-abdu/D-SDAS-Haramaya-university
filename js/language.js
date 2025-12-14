// Language management system for bilingual support (English/Amharic)

class LanguageManager {
    constructor() {
        this.currentLanguage = localStorage.getItem('language') || 'en';
        this.translations = {
            en: {
                // Common translations
                'login': 'Login',
                'logout': 'Logout',
                'loading': 'Loading...',
                'error': 'Error',
                'success': 'Success',
                'confirm': 'Confirm',
                'cancel': 'Cancel',
                'save': 'Save',
                'delete': 'Delete',
                'edit': 'Edit',
                'close': 'Close',
                'yes': 'Yes',
                'no': 'No',
                
                // Student interface
                'student_dashboard': 'Student Dashboard',
                'department_allocation': 'Department Allocation Probabilities',
                'binding_choice': 'Make Your Binding Choice',
                'time_remaining': 'Time Remaining',
                'high_chance': 'High Chance',
                'borderline': 'Borderline',
                'unlikely': 'Unlikely',
                
                // Admin interface
                'admin_dashboard': 'Admin Dashboard',
                'upload_data': 'Upload Data',
                'configure_round': 'Configure Round',
                'system_metrics': 'System Metrics',
                'audit_logs': 'Audit Logs',
                
                // Messages
                'choice_submitted': 'Your binding choice has been recorded.',
                'invalid_credentials': 'Invalid credentials. Please try again.',
                'session_expired': 'Your session has expired. Please login again.',
                'upload_success': 'File uploaded successfully.',
                'upload_error': 'Error uploading file. Please try again.',
                'config_saved': 'Configuration saved successfully.',
                'round_sealed': 'Allocation round has been sealed.',
                
                // Validation messages
                'required_field': 'This field is required',
                'invalid_student_id': 'Please enter a valid student ID',
                'invalid_password': 'Password must be at least 6 characters',
                'passwords_not_match': 'Passwords do not match',
                'invalid_email': 'Please enter a valid email address',
                'invalid_date': 'Please select a valid date',
                'invalid_file_type': 'Invalid file type. Please upload CSV or Excel files only.',
                'file_too_large': 'File size too large. Maximum size is 10MB.',
                
                // Time formats
                'hours': 'hours',
                'minutes': 'minutes',
                'seconds': 'seconds',
                'days': 'days',
                
                // Status messages
                'online': 'Online',
                'offline': 'Offline',
                'active': 'Active',
                'inactive': 'Inactive',
                'pending': 'Pending',
                'completed': 'Completed',
                'failed': 'Failed'
            },
            am: {
                // Common translations
                'login': 'ግባ',
                'logout': 'ውጣ',
                'loading': 'በመጫን ላይ...',
                'error': 'ስህተት',
                'success': 'ተሳክቷል',
                'confirm': 'አረጋግጥ',
                'cancel': 'ሰርዝ',
                'save': 'አስቀምጥ',
                'delete': 'ሰርዝ',
                'edit': 'አርም',
                'close': 'ዝጋ',
                'yes': 'አዎ',
                'no': 'አይ',
                
                // Student interface
                'student_dashboard': 'የተማሪ ዳሽቦርድ',
                'department_allocation': 'የዲፓርትመንት ምደባ ዕድሎች',
                'binding_choice': 'የመጨረሻ ምርጫዎን ያድርጉ',
                'time_remaining': 'የቀረ ጊዜ',
                'high_chance': 'ከፍተኛ ዕድል',
                'borderline': 'መካከለኛ',
                'unlikely': 'ዝቅተኛ ዕድል',
                
                // Admin interface
                'admin_dashboard': 'የአስተዳዳሪ ዳሽቦርድ',
                'upload_data': 'መረጃ ስቀል',
                'configure_round': 'ዙር አዋቅር',
                'system_metrics': 'የሲስተም መለኪያዎች',
                'audit_logs': 'የቁጥጥር ምዝገባዎች',
                
                // Messages
                'choice_submitted': 'የመጨረሻ ምርጫዎ ተመዝግቧል።',
                'invalid_credentials': 'የመግቢያ መረጃዎ ትክክል አይደሉም። እንደገና ይሞክሩ።',
                'session_expired': 'የመግቢያ ጊዜዎ አልቋል። እንደገና ይግቡ።',
                'upload_success': 'ፋይል በተሳካ ሁኔታ ተስቀሏል።',
                'upload_error': 'ፋይል በመስቀል ላይ ስህተት ተፈጥሯል። እንደገና ይሞክሩ።',
                'config_saved': 'ማዋቀሪያ በተሳካ ሁኔታ ተቀምጧል።',
                'round_sealed': 'የምደባ ዙር ተዘግቷል።',
                
                // Validation messages
                'required_field': 'ይህ ሜዳ ያስፈልጋል',
                'invalid_student_id': 'ትክክለኛ የተማሪ መለያ ያስገቡ',
                'invalid_password': 'የይለፍ ቃል ቢያንስ 6 ቁምፊዎች ሊኖሩት ይገባል',
                'passwords_not_match': 'የይለፍ ቃሎች አይመሳሰሉም',
                'invalid_email': 'ትክክለኛ ኢሜይል አድራሻ ያስገቡ',
                'invalid_date': 'ትክክለኛ ቀን ይምረጡ',
                'invalid_file_type': 'የተሳሳተ የፋይል አይነት። CSV ወይም Excel ፋይሎችን ብቻ ይስቀሉ።',
                'file_too_large': 'የፋይል መጠን በጣም ትልቅ ነው። ከፍተኛ መጠን 10MB ነው።',
                
                // Time formats
                'hours': 'ሰዓቶች',
                'minutes': 'ደቂቃዎች',
                'seconds': 'ሰከንዶች',
                'days': 'ቀናት',
                
                // Status messages
                'online': 'በመስመር ላይ',
                'offline': 'ከመስመር ውጭ',
                'active': 'ንቁ',
                'inactive': 'ንቁ ያልሆነ',
                'pending': 'በመጠባበቅ ላይ',
                'completed': 'ተጠናቋል',
                'failed': 'አልተሳካም'
            }
        };
        
        this.init();
    }
    
    init() {
        this.setLanguage(this.currentLanguage);
        this.bindEvents();
    }
    
    bindEvents() {
        // Language toggle dropdown
        const languageToggle = document.getElementById('languageToggle');
        if (languageToggle) {
            languageToggle.value = this.currentLanguage;
            languageToggle.addEventListener('change', (e) => {
                this.setLanguage(e.target.value);
            });
        }
        
        // Handle dynamic content updates
        document.addEventListener('contentUpdated', () => {
            this.updatePageContent();
        });
    }
    
    setLanguage(lang) {
        if (!this.translations[lang]) {
            console.warn(`Language ${lang} not supported, falling back to English`);
            lang = 'en';
        }
        
        this.currentLanguage = lang;
        localStorage.setItem('language', lang);
        
        // Update HTML lang attribute
        document.documentElement.lang = lang;
        
        // Update page content
        this.updatePageContent();
        
        // Update language toggle
        const languageToggle = document.getElementById('languageToggle');
        if (languageToggle) {
            languageToggle.value = lang;
        }
        
        // Dispatch language change event
        document.dispatchEvent(new CustomEvent('languageChanged', {
            detail: { language: lang }
        }));
    }
    
    updatePageContent() {
        // Update elements with data-en and data-am attributes
        const elements = document.querySelectorAll('[data-en][data-am]');
        elements.forEach(element => {
            const text = element.getAttribute(`data-${this.currentLanguage}`);
            if (text) {
                if (element.tagName === 'INPUT' && element.type === 'submit') {
                    element.value = text;
                } else if (element.tagName === 'INPUT' && element.placeholder) {
                    element.placeholder = text;
                } else {
                    element.textContent = text;
                }
            }
        });
        
        // Update option elements
        const options = document.querySelectorAll('option[data-en][data-am]');
        options.forEach(option => {
            const text = option.getAttribute(`data-${this.currentLanguage}`);
            if (text) {
                option.textContent = text;
            }
        });
        
        // Update placeholder texts
        const placeholders = document.querySelectorAll('[data-placeholder-en][data-placeholder-am]');
        placeholders.forEach(element => {
            const placeholder = element.getAttribute(`data-placeholder-${this.currentLanguage}`);
            if (placeholder) {
                element.placeholder = placeholder;
            }
        });
        
        // Update title attributes
        const titles = document.querySelectorAll('[data-title-en][data-title-am]');
        titles.forEach(element => {
            const title = element.getAttribute(`data-title-${this.currentLanguage}`);
            if (title) {
                element.title = title;
            }
        });
    }
    
    translate(key, fallback = null) {
        const translation = this.translations[this.currentLanguage][key] || 
                          this.translations['en'][key] || 
                          fallback || 
                          key;
        return translation;
    }
    
    getCurrentLanguage() {
        return this.currentLanguage;
    }
    
    isRTL() {
        // Amharic is written left-to-right, but this method is here for future RTL language support
        return false;
    }
    
    formatNumber(number) {
        // Format numbers according to locale
        try {
            const locale = this.currentLanguage === 'am' ? 'am-ET' : 'en-US';
            return new Intl.NumberFormat(locale).format(number);
        } catch (e) {
            return number.toString();
        }
    }
    
    formatDate(date, options = {}) {
        // Format dates according to locale
        try {
            const locale = this.currentLanguage === 'am' ? 'am-ET' : 'en-US';
            return new Intl.DateTimeFormat(locale, options).format(date);
        } catch (e) {
            return date.toLocaleDateString();
        }
    }
    
    formatTime(date, options = {}) {
        // Format time according to locale
        try {
            const locale = this.currentLanguage === 'am' ? 'am-ET' : 'en-US';
            return new Intl.DateTimeFormat(locale, {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
                ...options
            }).format(date);
        } catch (e) {
            return date.toLocaleTimeString();
        }
    }
    
    // Utility method to create bilingual elements
    createBilingualElement(tag, enText, amText, className = '') {
        const element = document.createElement(tag);
        element.setAttribute('data-en', enText);
        element.setAttribute('data-am', amText);
        element.textContent = this.currentLanguage === 'am' ? amText : enText;
        if (className) {
            element.className = className;
        }
        return element;
    }
    
    // Method to add translations dynamically
    addTranslations(lang, translations) {
        if (!this.translations[lang]) {
            this.translations[lang] = {};
        }
        Object.assign(this.translations[lang], translations);
    }
    
    // Method to get all available languages
    getAvailableLanguages() {
        return Object.keys(this.translations);
    }
}

// Initialize language manager when DOM is loaded
let languageManager;

document.addEventListener('DOMContentLoaded', () => {
    languageManager = new LanguageManager();
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = LanguageManager;
}