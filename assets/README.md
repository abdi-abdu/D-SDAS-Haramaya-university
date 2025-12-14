# Assets Directory

This directory contains static assets for the D-SDAS application.

## Required Assets

### Images
- `hu-logo.png` - Haramaya University official logo (60x60px recommended)

### Fonts (Optional)
- Custom fonts can be placed here if needed
- The application currently uses system fonts (Segoe UI, etc.)

### Icons (Optional)
- Custom icons for the application
- Currently using Unicode symbols and CSS-based icons

## Asset Guidelines

### Logo Requirements
- Format: PNG with transparent background
- Size: 60x60 pixels (or scalable SVG)
- Should be the official Haramaya University logo
- High resolution for retina displays

### Image Optimization
- Compress images for web delivery
- Use appropriate formats (PNG for logos, JPG for photos)
- Consider WebP format for modern browsers

### Accessibility
- Provide alt text for all images
- Ensure sufficient contrast for any text overlays
- Consider dark mode variants if needed

## Usage in Code

Images are referenced in HTML and CSS as:
```html
<img src="assets/hu-logo.png" alt="Haramaya University Logo" class="logo">
```

```css
.background-image {
    background-image: url('../assets/background.jpg');
}
```