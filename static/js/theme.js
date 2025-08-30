/**
 * Theme Editor Component
 * Handles the theme customization interface with color pickers and gradient support
 */

class ThemeEditor {
    constructor() {
        this.colorPickers = {};
        this.presets = {
            mystical: {
                primary_color: '#4B0082',
                secondary_color: '#8B008B',
                accent_color: '#FFD700',
                text_color: '#FFFFFF',
                background_color: '#000000',
                link_color: '#DDA0DD',
                gradient_primary: '#4B0082',
                gradient_secondary: '#8B008B'
            },
            ocean: {
                primary_color: '#006994',
                secondary_color: '#0891b2',
                accent_color: '#0ea5e9',
                text_color: '#FFFFFF',
                background_color: '#0c4a6e',
                link_color: '#7dd3fc',
                gradient_primary: '#006994',
                gradient_secondary: '#0891b2'
            },
            forest: {
                primary_color: '#166534',
                secondary_color: '#15803d',
                accent_color: '#22c55e',
                text_color: '#FFFFFF',
                background_color: '#052e16',
                link_color: '#86efac',
                gradient_primary: '#166534',
                gradient_secondary: '#15803d'
            },
            sunset: {
                primary_color: '#dc2626',
                secondary_color: '#ea580c',
                accent_color: '#f59e0b',
                text_color: '#FFFFFF',
                background_color: '#7f1d1d',
                link_color: '#fed7aa',
                gradient_primary: '#dc2626',
                gradient_secondary: '#ea580c'
            }
        };
        
        this.init();
    }

    init() {
        this.setupColorPickers();
        this.setupGradientToggle();
        this.setupPresetButtons();
        this.setupPreviewButton();
        this.setupFormHandlers();
        this.updateGradientVisibility();
        this.updateGradientPreview();
    }

    /**
     * Setup enhanced color pickers with better UX
     */
    setupColorPickers() {
        const colorInputs = document.querySelectorAll('.color-input');
        
        colorInputs.forEach(input => {
            const trigger = input.parentNode.querySelector('.color-picker-trigger');
            if (trigger) {
                // Set initial color and make it clickable
                this.updateColorTrigger(input, trigger);
                
                // Handle input changes
                input.addEventListener('input', () => {
                    this.updateColorTrigger(input, trigger);
                    this.updateLivePreview();
                });

                // Handle trigger clicks to open native color picker
                trigger.addEventListener('click', () => {
                    input.click();
                });

                // Validate hex color format
                input.addEventListener('blur', () => {
                    this.validateHexColor(input);
                });

                // Store reference for preset application
                this.colorPickers[input.name] = input;
            }
        });
    }

    /**
     * Update color trigger appearance
     */
    updateColorTrigger(input, trigger) {
        const color = input.value;
        trigger.style.backgroundColor = color;
        
        // Add contrast border for light colors
        const rgb = this.hexToRgb(color);
        if (rgb) {
            const brightness = (rgb.r * 299 + rgb.g * 587 + rgb.b * 114) / 1000;
            trigger.style.border = brightness > 200 ? '2px solid #ccc' : '2px solid transparent';
        }
    }

    /**
     * Validate hex color input
     */
    validateHexColor(input) {
        const hexPattern = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
        
        if (!hexPattern.test(input.value)) {
            // Try to fix common issues
            let value = input.value.trim();
            
            // Add # if missing
            if (!value.startsWith('#')) {
                value = '#' + value;
            }
            
            // Expand 3-digit hex to 6-digit
            if (value.length === 4) {
                value = '#' + value[1] + value[1] + value[2] + value[2] + value[3] + value[3];
            }
            
            // Validate again
            if (hexPattern.test(value)) {
                input.value = value;
                this.updateColorTrigger(input, input.parentNode.querySelector('.color-picker-trigger'));
            } else {
                // Reset to default if invalid
                input.value = '#4B0082';
                this.updateColorTrigger(input, input.parentNode.querySelector('.color-picker-trigger'));
                this.showToast('Invalid color format. Using default color.', 'warning');
            }
        }
    }

    /**
     * Setup gradient toggle functionality
     */
    setupGradientToggle() {
        const gradientToggle = document.getElementById('gradientToggle');
        const gradientControls = document.querySelectorAll('#gradientPrimary, #gradientSecondary');
        
        if (gradientToggle) {
            gradientToggle.addEventListener('change', () => {
                this.updateGradientVisibility();
                this.updateGradientPreview();
                this.updateLivePreview();
            });
        }
    }

    /**
     * Update gradient controls visibility
     */
    updateGradientVisibility() {
        const gradientToggle = document.getElementById('gradientToggle');
        const gradientControls = document.querySelectorAll('#gradientPrimary, #gradientSecondary');
        const gradientPreview = document.getElementById('gradientPreview');
        
        if (gradientToggle && gradientControls.length > 0) {
            const isEnabled = gradientToggle.checked;
            
            gradientControls.forEach(control => {
                control.style.display = isEnabled ? 'block' : 'none';
            });
            
            if (gradientPreview) {
                gradientPreview.style.display = isEnabled ? 'block' : 'none';
            }
        }
    }

    /**
     * Update gradient preview
     */
    updateGradientPreview() {
        const gradientToggle = document.getElementById('gradientToggle');
        const gradientPrimary = document.querySelector('input[name="gradient_primary"]');
        const gradientSecondary = document.querySelector('input[name="gradient_secondary"]');
        const gradientSample = document.querySelector('.gradient-sample');
        
        if (gradientToggle && gradientToggle.checked && gradientPrimary && gradientSecondary && gradientSample) {
            const primaryColor = gradientPrimary.value;
            const secondaryColor = gradientSecondary.value;
            
            gradientSample.style.background = `linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%)`;
        }
    }

    /**
     * Setup color preset buttons
     */
    setupPresetButtons() {
        const presetButtons = document.querySelectorAll('.preset-btn');
        
        presetButtons.forEach(button => {
            button.addEventListener('click', () => {
                const presetName = button.dataset.preset;
                this.applyPreset(presetName);
            });
        });
    }

    /**
     * Apply color preset
     */
    applyPreset(presetName) {
        const preset = this.presets[presetName];
        if (!preset) return;

        // Apply each color from the preset
        Object.keys(preset).forEach(colorKey => {
            const input = this.colorPickers[colorKey];
            if (input) {
                input.value = preset[colorKey];
                const trigger = input.parentNode.querySelector('.color-picker-trigger');
                if (trigger) {
                    this.updateColorTrigger(input, trigger);
                }
            }
        });

        // Update gradient preview and live preview
        this.updateGradientPreview();
        this.updateLivePreview();
        
        this.showToast(`Applied ${presetName.charAt(0).toUpperCase() + presetName.slice(1)} theme preset`, 'success');
    }

    /**
     * Setup preview button
     */
    setupPreviewButton() {
        const previewBtn = document.getElementById('previewBtn');
        if (previewBtn) {
            previewBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.previewChanges();
            });
        }
    }

    /**
     * Preview theme changes without saving
     */
    previewChanges() {
        this.updateLivePreview();
        this.showToast('Preview updated! Changes are temporary until saved.', 'info');
    }

    /**
     * Update live preview of theme changes
     */
    updateLivePreview() {
        const formData = new FormData(document.getElementById('themeForm'));
        const gradientEnabled = formData.get('gradient_enabled') === 'y';
        
        // Update CSS custom properties for live preview
        const root = document.documentElement;
        
        // Apply colors
        root.style.setProperty('--admin-primary', formData.get('primary_color'));
        root.style.setProperty('--admin-secondary', formData.get('secondary_color'));
        root.style.setProperty('--admin-accent', formData.get('accent_color'));
        root.style.setProperty('--admin-text', formData.get('text_color'));
        root.style.setProperty('--admin-bg', formData.get('background_color'));
        
        // Apply gradient if enabled
        if (gradientEnabled) {
            const gradientPrimary = formData.get('gradient_primary');
            const gradientSecondary = formData.get('gradient_secondary');
            
            if (gradientPrimary && gradientSecondary) {
                root.style.setProperty('--gradient-primary', gradientPrimary);
                root.style.setProperty('--gradient-secondary', gradientSecondary);
                
                // Apply gradient to body
                document.body.style.background = `linear-gradient(135deg, ${gradientPrimary} 0%, ${gradientSecondary} 100%)`;
                
                // Update navbar with gradient
                const navbar = document.querySelector('.navbar');
                if (navbar) {
                    const primaryRgb = this.hexToRgb(gradientPrimary);
                    const secondaryRgb = this.hexToRgb(gradientSecondary);
                    
                    if (primaryRgb && secondaryRgb) {
                        navbar.style.background = `linear-gradient(135deg, rgba(${primaryRgb.r}, ${primaryRgb.g}, ${primaryRgb.b}, 0.95) 0%, rgba(${secondaryRgb.r}, ${secondaryRgb.g}, ${secondaryRgb.b}, 0.95) 100%) !important`;
                    }
                }
                
                // Update cards with subtle gradient
                const cards = document.querySelectorAll('.admin-card');
                cards.forEach(card => {
                    if (primaryRgb && secondaryRgb) {
                        card.style.background = `linear-gradient(135deg, rgba(${primaryRgb.r}, ${primaryRgb.g}, ${primaryRgb.b}, 0.1) 0%, rgba(${secondaryRgb.r}, ${secondaryRgb.g}, ${secondaryRgb.b}, 0.1) 100%)`;
                    }
                });
                
                // Update buttons with gradient
                const primaryBtns = document.querySelectorAll('.btn-primary');
                primaryBtns.forEach(btn => {
                    btn.style.background = `linear-gradient(135deg, ${gradientPrimary} 0%, ${gradientSecondary} 100%)`;
                    btn.style.border = 'none';
                });
            }
        } else {
            // Reset to solid colors
            document.body.style.background = formData.get('background_color');
            
            const navbar = document.querySelector('.navbar');
            if (navbar) {
                navbar.style.background = `rgba(75, 0, 130, 0.95) !important`;
            }
        }
    }

    /**
     * Setup form handlers
     */
    setupFormHandlers() {
        const form = document.getElementById('themeForm');
        if (form) {
            // Add real-time preview updates
            const inputs = form.querySelectorAll('input, select, textarea');
            inputs.forEach(input => {
                input.addEventListener('input', () => {
                    if (input.name.includes('gradient')) {
                        this.updateGradientPreview();
                    }
                    this.debounce(() => this.updateLivePreview(), 300);
                });
            });

            // Form validation
            form.addEventListener('submit', (e) => {
                if (!this.validateForm(form)) {
                    e.preventDefault();
                }
            });
        }
    }

    /**
     * Validate theme form
     */
    validateForm(form) {
        let isValid = true;
        const colorInputs = form.querySelectorAll('.color-input');
        
        colorInputs.forEach(input => {
            if (!this.isValidHexColor(input.value)) {
                this.showFieldError(input, 'Please enter a valid hex color');
                isValid = false;
            } else {
                this.clearFieldError(input);
            }
        });
        
        // Validate site name
        const siteNameInput = form.querySelector('input[name="site_name"]');
        if (siteNameInput && !siteNameInput.value.trim()) {
            this.showFieldError(siteNameInput, 'Site name is required');
            isValid = false;
        } else if (siteNameInput) {
            this.clearFieldError(siteNameInput);
        }
        
        return isValid;
    }

    /**
     * Show field validation error
     */
    showFieldError(input, message) {
        this.clearFieldError(input);
        
        input.classList.add('is-invalid');
        
        const errorDiv = document.createElement('div');
        errorDiv.className = 'invalid-feedback';
        errorDiv.textContent = message;
        
        input.parentNode.appendChild(errorDiv);
    }

    /**
     * Clear field validation error
     */
    clearFieldError(input) {
        input.classList.remove('is-invalid');
        const errorDiv = input.parentNode.querySelector('.invalid-feedback');
        if (errorDiv) {
            errorDiv.remove();
        }
    }

    /**
     * Check if string is valid hex color
     */
    isValidHexColor(hex) {
        return /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(hex);
    }

    /**
     * Convert hex color to RGB
     */
    hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : null;
    }

    /**
     * Debounce utility function
     */
    debounce(func, wait) {
        if (this.debounceTimeout) {
            clearTimeout(this.debounceTimeout);
        }
        this.debounceTimeout = setTimeout(func, wait);
    }

    /**
     * Show toast notification
     */
    showToast(message, type = 'info') {
        // Use the admin panel's toast function if available
        if (window.adminPanel && window.adminPanel.showToast) {
            window.adminPanel.showToast(message, type);
            return;
        }

        // Fallback toast implementation
        const toast = document.createElement('div');
        toast.className = `toast-notification toast-${type}`;
        toast.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 9999;
            padding: 1rem 1.5rem;
            border-radius: 8px;
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
            color: white;
            font-weight: 500;
            animation: slideInRight 0.3s ease;
        `;
        
        // Set background color based on type
        switch (type) {
            case 'success':
                toast.style.backgroundColor = '#28a745';
                break;
            case 'error':
                toast.style.backgroundColor = '#dc3545';
                break;
            case 'warning':
                toast.style.backgroundColor = '#ffc107';
                toast.style.color = '#212529';
                break;
            default:
                toast.style.backgroundColor = '#17a2b8';
        }
        
        toast.innerHTML = `
            <div style="display: flex; align-items: center; gap: 0.5rem;">
                <i class="fas fa-${this.getToastIcon(type)}"></i>
                <span>${message}</span>
            </div>
        `;
        
        document.body.appendChild(toast);
        
        setTimeout(() => {
            if (toast.parentNode) {
                toast.style.animation = 'slideOutRight 0.3s ease';
                setTimeout(() => toast.remove(), 300);
            }
        }, 4000);
    }

    /**
     * Get icon for toast type
     */
    getToastIcon(type) {
        switch (type) {
            case 'success': return 'check-circle';
            case 'error': return 'exclamation-circle';
            case 'warning': return 'exclamation-triangle';
            default: return 'info-circle';
        }
    }

    /**
     * Reset theme to defaults
     */
    resetTheme() {
        if (confirm('Are you sure you want to reset all theme settings to defaults?')) {
            this.applyPreset('mystical');
            
            // Reset gradient toggle
            const gradientToggle = document.getElementById('gradientToggle');
            if (gradientToggle) {
                gradientToggle.checked = false;
                this.updateGradientVisibility();
            }
            
            // Clear custom CSS
            const customCssInput = document.querySelector('textarea[name="custom_css"]');
            if (customCssInput) {
                customCssInput.value = '';
            }
            
            this.showToast('Theme reset to defaults', 'success');
        }
    }

    /**
     * Export current theme settings
     */
    exportTheme() {
        const formData = new FormData(document.getElementById('themeForm'));
        const themeData = {};
        
        // Collect all theme-related form data
        for (const [key, value] of formData.entries()) {
            if (key.includes('color') || key.includes('gradient') || key === 'custom_css') {
                themeData[key] = value;
            }
        }
        
        // Create download link
        const blob = new Blob([JSON.stringify(themeData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'nightshadesbloom-theme.json';
        a.click();
        URL.revokeObjectURL(url);
        
        this.showToast('Theme exported successfully', 'success');
    }

    /**
     * Import theme settings
     */
    importTheme(fileInput) {
        const file = fileInput.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const themeData = JSON.parse(e.target.result);
                
                // Apply imported theme data
                Object.keys(themeData).forEach(key => {
                    const input = document.querySelector(`[name="${key}"]`);
                    if (input) {
                        input.value = themeData[key];
                        
                        // Update color trigger if it's a color input
                        if (key.includes('color')) {
                            const trigger = input.parentNode.querySelector('.color-picker-trigger');
                            if (trigger) {
                                this.updateColorTrigger(input, trigger);
                            }
                        }
                    }
                });
                
                // Update gradient toggle if needed
                const gradientToggle = document.getElementById('gradientToggle');
                if (gradientToggle && themeData.gradient_enabled) {
                    gradientToggle.checked = themeData.gradient_enabled === 'y';
                    this.updateGradientVisibility();
                }
                
                this.updateGradientPreview();
                this.updateLivePreview();
                this.showToast('Theme imported successfully', 'success');
                
            } catch (error) {
                this.showToast('Invalid theme file format', 'error');
            }
        };
        
        reader.readAsText(file);
    }
}

// Add additional CSS for enhanced theme editor
const themeEditorCSS = `
    .color-picker-trigger {
        cursor: pointer;
        transition: all 0.3s ease;
        position: relative;
    }
    
    .color-picker-trigger:hover {
        transform: scale(1.1);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
    }
    
    .color-picker-trigger:active {
        transform: scale(0.95);
    }
    
    .gradient-preview {
        border: 1px solid var(--admin-border);
        border-radius: 12px;
        overflow: hidden;
        margin-top: 1rem;
        transition: all 0.3s ease;
    }
    
    .gradient-preview:hover {
        transform: translateY(-2px);
        box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
    }
    
    .gradient-sample {
        height: 80px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 600;
        color: white;
        text-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
        position: relative;
        overflow: hidden;
    }
    
    .gradient-sample::before {
        content: '';
        position: absolute;
        top: 0;
        left: -100%;
        width: 100%;
        height: 100%;
        background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
        animation: shimmer 2s infinite;
    }
    
    @keyframes shimmer {
        0% { left: -100%; }
        100% { left: 100%; }
    }
    
    .preset-btn {
        transition: all 0.3s ease;
        cursor: pointer;
    }
    
    .preset-btn:hover {
        transform: translateY(-3px);
        box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2);
    }
    
    .preset-sample {
        transition: all 0.3s ease;
        border: 2px solid transparent;
    }
    
    .preset-btn:hover .preset-sample {
        border-color: var(--admin-accent);
        transform: scale(1.05);
    }
    
    .is-invalid {
        border-color: #dc3545 !important;
        box-shadow: 0 0 0 0.2rem rgba(220, 53, 69, 0.25) !important;
    }
    
    .invalid-feedback {
        display: block;
        width: 100%;
        margin-top: 0.25rem;
        font-size: 0.875em;
        color: #dc3545;
    }
    
    .theme-actions {
        display: flex;
        gap: 0.5rem;
        flex-wrap: wrap;
        margin-top: 1rem;
    }
    
    .theme-actions .btn {
        flex: 1;
        min-width: 120px;
    }
    
    @media (max-width: 768px) {
        .theme-actions .btn {
            flex: none;
            width: 100%;
        }
        
        .preset-colors {
            grid-template-columns: repeat(2, 1fr);
        }
    }
`;

// Add the CSS to the page
const style = document.createElement('style');
style.textContent = themeEditorCSS;
document.head.appendChild(style);

// Export for global use
window.ThemeEditor = ThemeEditor;
