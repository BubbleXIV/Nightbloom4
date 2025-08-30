/**
 * Admin Panel JavaScript
 * Handles common admin functionality across all admin pages
 */

class AdminPanel {
    constructor() {
        this.init();
    }

    init() {
        this.setupColorPickers();
        this.setupFormHandlers();
        this.setupConfirmations();
        this.setupTooltips();
        this.setupAutoSave();
        this.setupImagePreviews();
        this.setupFileUploads();
    }

    /**
     * Initialize color pickers for theme customization
     */
    setupColorPickers() {
        const colorInputs = document.querySelectorAll('.color-input');
        
        colorInputs.forEach(input => {
            const trigger = input.parentNode.querySelector('.color-picker-trigger');
            if (trigger) {
                // Set initial color
                trigger.style.backgroundColor = input.value;
                
                // Update trigger when input changes
                input.addEventListener('input', () => {
                    trigger.style.backgroundColor = input.value;
                    this.updateThemePreview();
                });
                
                // Initialize Pickr color picker
                if (typeof Pickr !== 'undefined') {
                    const pickr = Pickr.create({
                        el: trigger,
                        theme: 'classic',
                        default: input.value,
                        components: {
                            preview: true,
                            opacity: false,
                            hue: true,
                            interaction: {
                                hex: true,
                                rgba: false,
                                hsla: false,
                                hsva: false,
                                cmyk: false,
                                input: true,
                                clear: false,
                                save: true
                            }
                        }
                    });

                    pickr.on('save', (color) => {
                        if (color) {
                            const hexColor = color.toHEXA().toString();
                            input.value = hexColor;
                            trigger.style.backgroundColor = hexColor;
                            this.updateThemePreview();
                        }
                        pickr.hide();
                    });
                }
            }
        });
    }

    /**
     * Update theme preview in real-time
     */
    updateThemePreview() {
        const primaryColor = document.querySelector('input[name="primary_color"]')?.value;
        const secondaryColor = document.querySelector('input[name="secondary_color"]')?.value;
        const accentColor = document.querySelector('input[name="accent_color"]')?.value;
        
        if (primaryColor && secondaryColor) {
            const gradientPreview = document.querySelector('.gradient-sample');
            if (gradientPreview) {
                gradientPreview.style.background = `linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%)`;
            }
        }
        
        // Update CSS custom properties for live preview
        if (primaryColor) {
            document.documentElement.style.setProperty('--admin-primary', primaryColor);
        }
        if (secondaryColor) {
            document.documentElement.style.setProperty('--admin-secondary', secondaryColor);
        }
        if (accentColor) {
            document.documentElement.style.setProperty('--admin-accent', accentColor);
        }
    }

    /**
     * Setup form handlers for better UX
     */
    setupFormHandlers() {
        // Auto-resize textareas
        const textareas = document.querySelectorAll('textarea');
        textareas.forEach(textarea => {
            this.autoResize(textarea);
            textarea.addEventListener('input', () => this.autoResize(textarea));
        });

        // Form validation feedback
        const forms = document.querySelectorAll('form');
        forms.forEach(form => {
            form.addEventListener('submit', (e) => {
                if (!form.checkValidity()) {
                    e.preventDefault();
                    e.stopPropagation();
                    this.showValidationErrors(form);
                }
                form.classList.add('was-validated');
            });
        });

        // Real-time validation
        const inputs = document.querySelectorAll('.form-control, .form-select');
        inputs.forEach(input => {
            input.addEventListener('blur', () => {
                this.validateField(input);
            });
        });
    }

    /**
     * Auto-resize textarea to fit content
     */
    autoResize(textarea) {
        textarea.style.height = 'auto';
        textarea.style.height = textarea.scrollHeight + 'px';
    }

    /**
     * Validate individual field
     */
    validateField(field) {
        const feedback = field.parentNode.querySelector('.invalid-feedback');
        
        if (!field.checkValidity()) {
            field.classList.add('is-invalid');
            if (feedback) {
                feedback.textContent = field.validationMessage;
            }
        } else {
            field.classList.remove('is-invalid');
            field.classList.add('is-valid');
        }
    }

    /**
     * Show validation errors
     */
    showValidationErrors(form) {
        const invalidFields = form.querySelectorAll(':invalid');
        if (invalidFields.length > 0) {
            invalidFields[0].focus();
            this.showToast('Please fix the highlighted errors', 'error');
        }
    }

    /**
     * Setup confirmation dialogs for destructive actions
     */
    setupConfirmations() {
        const deleteButtons = document.querySelectorAll('[data-confirm]');
        deleteButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const message = button.dataset.confirm || 'Are you sure?';
                if (!confirm(message)) {
                    e.preventDefault();
                }
            });
        });
    }

    /**
     * Setup tooltips
     */
    setupTooltips() {
        if (typeof bootstrap !== 'undefined' && bootstrap.Tooltip) {
            const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
            tooltipTriggerList.map(function (tooltipTriggerEl) {
                return new bootstrap.Tooltip(tooltipTriggerEl);
            });
        }
    }

    /**
     * Setup auto-save functionality
     */
    setupAutoSave() {
        const autoSaveForms = document.querySelectorAll('[data-auto-save]');
        autoSaveForms.forEach(form => {
            let timeout;
            const inputs = form.querySelectorAll('input, textarea, select');
            
            inputs.forEach(input => {
                input.addEventListener('input', () => {
                    clearTimeout(timeout);
                    timeout = setTimeout(() => {
                        this.autoSave(form);
                    }, 2000); // Auto-save after 2 seconds of inactivity
                });
            });
        });
    }

    /**
     * Auto-save form data
     */
    autoSave(form) {
        const formData = new FormData(form);
        const url = form.dataset.autoSave;
        
        if (url) {
            fetch(url, {
                method: 'POST',
                body: formData
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    this.showToast('Auto-saved', 'success', 2000);
                }
            })
            .catch(() => {
                this.showToast('Auto-save failed', 'error');
            });
        }
    }

    /**
     * Setup image preview functionality
     */
    setupImagePreviews() {
        const imageInputs = document.querySelectorAll('input[type="file"][accept*="image"]');
        
        imageInputs.forEach(input => {
            input.addEventListener('change', (e) => {
                this.previewImage(e.target);
            });
        });
    }

    /**
     * Preview uploaded image
     */
    previewImage(input) {
        const file = input.files[0];
        if (file && file.type.startsWith('image/')) {
            const reader = new FileReader();
            
            reader.onload = (e) => {
                let preview = input.parentNode.querySelector('.image-preview');
                if (!preview) {
                    preview = document.createElement('div');
                    preview.className = 'image-preview mt-2';
                    input.parentNode.appendChild(preview);
                }
                
                preview.innerHTML = `
                    <img src="${e.target.result}" alt="Preview" class="img-thumbnail" style="max-height: 100px;">
                    <div class="mt-1">
                        <small class="text-muted">${file.name} (${this.formatFileSize(file.size)})</small>
                    </div>
                `;
            };
            
            reader.readAsDataURL(file);
        }
    }

    /**
     * Setup file upload with drag and drop
     */
    setupFileUploads() {
        const uploadAreas = document.querySelectorAll('.upload-area');
        
        uploadAreas.forEach(area => {
            area.addEventListener('dragover', this.handleDragOver);
            area.addEventListener('dragleave', this.handleDragLeave);
            area.addEventListener('drop', this.handleDrop.bind(this));
        });
    }

    handleDragOver(e) {
        e.preventDefault();
        e.currentTarget.classList.add('drag-over');
    }

    handleDragLeave(e) {
        e.preventDefault();
        e.currentTarget.classList.remove('drag-over');
    }

    handleDrop(e) {
        e.preventDefault();
        e.currentTarget.classList.remove('drag-over');
        
        const files = e.dataTransfer.files;
        const fileInput = e.currentTarget.querySelector('input[type="file"]');
        
        if (fileInput && files.length > 0) {
            fileInput.files = files;
            fileInput.dispatchEvent(new Event('change', { bubbles: true }));
        }
    }

    /**
     * Format file size for display
     */
    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    /**
     * Show toast notification
     */
    showToast(message, type = 'info', duration = 5000) {
        const toast = document.createElement('div');
        toast.className = `toast-notification toast-${type}`;
        toast.innerHTML = `
            <div class="toast-content">
                <i class="fas fa-${this.getToastIcon(type)} me-2"></i>
                ${message}
            </div>
            <button type="button" class="toast-close" onclick="this.parentElement.remove()">
                <i class="fas fa-times"></i>
            </button>
        `;
        
        // Style the toast
        Object.assign(toast.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            zIndex: '9999',
            padding: '1rem',
            borderRadius: '8px',
            boxShadow: '0 4px 15px rgba(0, 0, 0, 0.2)',
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
            minWidth: '300px',
            animation: 'slideInRight 0.3s ease'
        });
        
        // Set colors based on type
        switch (type) {
            case 'success':
                toast.style.background = '#28a745';
                toast.style.color = 'white';
                break;
            case 'error':
                toast.style.background = '#dc3545';
                toast.style.color = 'white';
                break;
            case 'warning':
                toast.style.background = '#ffc107';
                toast.style.color = '#212529';
                break;
            default:
                toast.style.background = '#17a2b8';
                toast.style.color = 'white';
        }
        
        document.body.appendChild(toast);
        
        // Auto-remove after duration
        setTimeout(() => {
            if (toast.parentNode) {
                toast.style.animation = 'slideOutRight 0.3s ease';
                setTimeout(() => toast.remove(), 300);
            }
        }, duration);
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
     * Copy text to clipboard
     */
    copyToClipboard(text) {
        if (navigator.clipboard) {
            navigator.clipboard.writeText(text).then(() => {
                this.showToast('Copied to clipboard!', 'success', 2000);
            });
        } else {
            // Fallback for older browsers
            const textarea = document.createElement('textarea');
            textarea.value = text;
            document.body.appendChild(textarea);
            textarea.select();
            document.execCommand('copy');
            document.body.removeChild(textarea);
            this.showToast('Copied to clipboard!', 'success', 2000);
        }
    }

    /**
     * Utility method to make AJAX requests
     */
    async request(url, options = {}) {
        const defaults = {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            }
        };
        
        const config = { ...defaults, ...options };
        
        try {
            const response = await fetch(url, config);
            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.message || 'Request failed');
            }
            
            return data;
        } catch (error) {
            this.showToast(error.message, 'error');
            throw error;
        }
    }
}

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    .toast-close {
        background: none;
        border: none;
        color: inherit;
        opacity: 0.7;
        cursor: pointer;
        padding: 0;
    }
    
    .toast-close:hover {
        opacity: 1;
    }
    
    .drag-over {
        border-color: var(--admin-accent) !important;
        background: rgba(255, 215, 0, 0.1) !important;
    }
    
    .is-invalid {
        border-color: #dc3545 !important;
    }
    
    .is-valid {
        border-color: #28a745 !important;
    }
    
    .image-preview img {
        border: 1px solid var(--admin-border);
    }
`;
document.head.appendChild(style);

// Initialize admin panel when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.adminPanel = new AdminPanel();
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AdminPanel;
}
