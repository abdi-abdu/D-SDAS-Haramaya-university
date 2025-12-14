# Dynamic Student Department Allocation System (D-SDAS)

A modern, responsive web application for Haramaya University's student department allocation system.

## 🎯 Overview

D-SDAS is a bilingual (English/Amharic) web application that helps students view department allocation probabilities and make binding choices for their academic programs. The system includes both student and administrative interfaces.

## ✨ Features

### Student Interface
- **Secure Authentication** - Student ID and password login
- **Real-time Countdown Timer** - Shows time remaining for allocation round
- **Department Probability Visualization** - Color-coded probability indicators
- **Advanced Filtering** - Filter by campus, college, or search departments
- **Binding Choice System** - Submit final department selection with confirmation
- **Bilingual Support** - Full English/Amharic language toggle
- **Mobile-First Design** - Optimized for Android devices

### Admin Interface
- **Secure Admin Portal** - Separate authentication for administrators
- **File Upload System** - CSV/Excel data upload with validation
- **Configuration Management** - Set allocation round parameters and weights
- **System Metrics** - Dashboard with statistics and activity monitoring
- **Audit Logging** - Complete activity tracking and reporting
- **Round Management** - Start, configure, and seal allocation rounds

## 🛠 Technology Stack

- **HTML5** - Semantic markup and accessibility
- **CSS3** - Flexbox/Grid layouts, responsive design
- **Vanilla JavaScript (ES6+)** - No frameworks, pure JavaScript
- **Mobile-First Approach** - Progressive enhancement for larger screens

## 📁 Project Structure

```
D-SDAS/
├── index.html                 # Student login page
├── student-dashboard.html     # Main student interface
├── admin-login.html          # Admin authentication
├── admin-dashboard.html      # Admin control panel
├── css/
│   ├── styles.css           # Main stylesheet
│   ├── admin.css            # Admin-specific styles
│   └── responsive.css       # Mobile responsiveness
├── js/
│   ├── main.js              # Core application logic
│   ├── language.js          # Bilingual support system
│   ├── auth.js              # Student authentication
│   ├── dashboard.js         # Student dashboard functionality
│   ├── timer.js             # Countdown timer system
│   ├── admin-auth.js        # Admin authentication
│   ├── admin-dashboard.js   # Admin dashboard logic
│   ├── admin-upload.js      # File upload handling
│   └── admin-config.js      # Configuration management
├── assets/
│   └── README.md            # Asset guidelines
└── README.md                # This file
```

## 🚀 Getting Started

### Prerequisites
- Modern web browser (Chrome, Firefox, Safari, Edge)
- Web server (for development: Live Server, Python HTTP server, etc.)

### Installation

1. **Clone or download** the project files
2. **Add Haramaya University logo** to `assets/hu-logo.png`
3. **Start a local web server** in the project directory:

   ```bash
   # Using Python 3
   python -m http.server 8000
   
   # Using Node.js (http-server)
   npx http-server
   
   # Using PHP
   php -S localhost:8000
   ```

4. **Open your browser** and navigate to `http://localhost:8000`

### Demo Credentials

**Student Login:**
- Student ID: Any alphanumeric value
- Password: Any password (6+ characters)

**Admin Login:**
- Username: `admin`
- Password: `admin123`

## 🌍 Language Support

The application supports full bilingual functionality:

- **English** - Default language
- **Amharic (አማርኛ)** - Complete translation
- **Dynamic Switching** - Language toggle in header
- **Persistent Preference** - Remembers user's language choice

## 📱 Responsive Design

- **Mobile-First** - Optimized for smartphones and tablets
- **Touch-Friendly** - Large buttons and touch targets
- **Adaptive Layout** - Graceful degradation on smaller screens
- **Accessibility** - WCAG 2.1 AA compliant

## 🔧 Configuration

### API Integration
The application is designed to work with a backend API. Update the `apiBaseUrl` in each JavaScript module:

```javascript
// In js/auth.js, js/dashboard.js, etc.
this.apiBaseUrl = 'https://your-api-domain.com/api';
```

### Customization
- **Colors**: Modify CSS variables in `css/styles.css`
- **Branding**: Replace logo in `assets/` directory
- **Languages**: Add translations in `js/language.js`

## 🔒 Security Features

- **Session Management** - Automatic timeout and renewal
- **Input Validation** - Client-side form validation
- **Audit Logging** - Complete activity tracking
- **Secure Authentication** - Token-based auth ready
- **CSRF Protection** - Ready for backend integration

## ♿ Accessibility

- **Keyboard Navigation** - Full keyboard support
- **Screen Reader Support** - ARIA labels and live regions
- **High Contrast** - Support for high contrast mode
- **Focus Management** - Clear focus indicators
- **Reduced Motion** - Respects user motion preferences

## 📊 Browser Support

- **Chrome** 60+ ✅
- **Firefox** 55+ ✅
- **Safari** 12+ ✅
- **Edge** 79+ ✅
- **Mobile Browsers** ✅

## 🔄 Development Workflow

### File Organization
- Keep HTML semantic and accessible
- Use CSS custom properties for theming
- Write modular, reusable JavaScript
- Follow mobile-first responsive design

### Code Style
- Use meaningful variable and function names
- Comment complex logic
- Follow consistent indentation
- Validate HTML and CSS

### Testing
- Test on multiple devices and browsers
- Verify accessibility with screen readers
- Test with slow network connections
- Validate form inputs and error handling

## 🚀 Deployment

### Production Checklist
- [ ] Minify CSS and JavaScript files
- [ ] Optimize images and assets
- [ ] Configure proper HTTP headers
- [ ] Set up HTTPS
- [ ] Test on target devices
- [ ] Configure API endpoints
- [ ] Set up error monitoring

### Hosting Options
- **Static Hosting**: Netlify, Vercel, GitHub Pages
- **Traditional Hosting**: Apache, Nginx
- **CDN**: CloudFlare, AWS CloudFront

## 🤝 Contributing

1. Follow the existing code style
2. Test on multiple browsers
3. Ensure accessibility compliance
4. Update documentation as needed
5. Test bilingual functionality

## 📄 License

This project is developed for Haramaya University. All rights reserved.

## 🆘 Support

For technical support or questions:
- Review the code documentation
- Check browser console for errors
- Verify API connectivity
- Test with demo credentials

## 🔮 Future Enhancements

- **Offline Support** - Service worker implementation
- **Push Notifications** - Real-time updates
- **Advanced Analytics** - Detailed reporting
- **Mobile App** - Native mobile applications
- **Additional Languages** - Support for more languages

---

**Built with ❤️ for Haramaya University**