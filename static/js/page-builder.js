/**
 * Page Builder Component
 * Handles the visual page building interface for creating and editing pages
 */

class PageBuilder {
    constructor() {
        this.components = [];
        this.currentEditingIndex = null;
        this.draggedElement = null;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setupModeToggle();
        this.setupComponentButtons();
        this.setupCanvas();
        this.setupSortable();
    }

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        // Form submission
        const form = document.getElementById('pageForm');
        if (form) {
            form.addEventListener('submit', (e) => {
                this.saveComponents();
            });
        }

        // Preview button
        const previewBtn = document.getElementById('previewPage');
        if (previewBtn) {
            previewBtn.addEventListener('click', () => {
                this.previewPage();
            });
        }
    }

    /**
     * Setup mode toggle between builder and code
     */
    setupModeToggle() {
        const builderModeBtn = document.getElementById('builderMode');
        const codeModeBtn = document.getElementById('codeMode');
        const pageBuilder = document.getElementById('pageBuilder');
        const htmlEditor = document.getElementById('htmlEditor');

        if (builderModeBtn && codeModeBtn) {
            builderModeBtn.addEventListener('click', () => {
                this.switchMode('builder', builderModeBtn, codeModeBtn, pageBuilder, htmlEditor);
            });

            codeModeBtn.addEventListener('click', () => {
                this.switchMode('code', builderModeBtn, codeModeBtn, pageBuilder, htmlEditor);
            });
        }
    }

    switchMode(mode, builderBtn, codeBtn, builderEl, codeEl) {
        if (mode === 'builder') {
            builderBtn.classList.add('btn-primary');
            builderBtn.classList.remove('btn-outline-primary');
            codeBtn.classList.add('btn-outline-secondary');
            codeBtn.classList.remove('btn-primary');
            builderEl.style.display = 'block';
            codeEl.style.display = 'none';
            
            // Convert HTML back to components if needed
            this.parseHtmlToComponents();
        } else {
            codeBtn.classList.add('btn-primary');
            codeBtn.classList.remove('btn-outline-secondary');
            builderBtn.classList.add('btn-outline-primary');
            builderBtn.classList.remove('btn-primary');
            builderEl.style.display = 'none';
            codeEl.style.display = 'block';
            
            // Convert components to HTML
            this.generateHtml();
        }
    }

    /**
     * Setup component add buttons
     */
setupComponentButtons() {
    const componentButtons = document.querySelectorAll('.add-component');
    componentButtons.forEach(button => {
        // Remove any existing event listeners
        button.removeEventListener('click', this.handleComponentClick);
        // Add new event listener
        button.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            const type = button.dataset.type;
            console.log('Adding component:', type); // Debug log
            this.addComponent(type);
        });
    });
}

createComponent(type) {
    const defaults = {
        heading: {
            type: 'heading',
            content: {
                text: 'New Heading',
                level: 'h2',
                alignment: 'left'
            }
        },
        text: {
            type: 'text',
            content: {
                text: '<p>Your text content goes here...</p>',
                alignment: 'left'
            }
        },
        image: {
            type: 'image',
            content: {
                src: '',
                alt: 'Image description',
                caption: '',
                alignment: 'center'
            }
        },
        button: {
            type: 'button',
            content: {
                text: 'Click Me',
                href: '#',
                style: 'primary',
                alignment: 'center'
            }
        },
        columns: {
            type: 'columns',
            content: {
                columns: ['<p>Column 1 content</p>', '<p>Column 2 content</p>']
            }
        },
        divider: {
            type: 'divider',
            content: {
                style: 'solid',
                alignment: 'center'
            }
        }
    };
    return defaults[type] || defaults.text;
}

    /**
     * Setup canvas for components
     */
    setupCanvas() {
        const canvas = document.getElementById('builderCanvas');
        if (canvas) {
            // Remove placeholder when components are added
            this.canvas = canvas;
        }
    }

    /**
     * Setup sortable functionality
     */
    setupSortable() {
        if (typeof Sortable !== 'undefined' && this.canvas) {
            this.sortable = Sortable.create(this.canvas, {
                animation: 150,
                ghostClass: 'sortable-ghost',
                chosenClass: 'sortable-chosen',
                dragClass: 'sortable-drag',
                onEnd: (evt) => {
                    this.reorderComponents(evt.oldIndex, evt.newIndex);
                }
            });
        }
    }

    /**
     * Add a new component
     */
    addComponent(type) {
        const component = this.createComponent(type);
        this.components.push(component);
        this.renderComponents();
        this.openComponentEditor(this.components.length - 1);
    }

    /**
     * Create a new component with default values
     */
    createComponent(type) {
        const defaults = {
            heading: {
                type: 'heading',
                content: {
                    text: 'New Heading',
                    level: 'h2',
                    alignment: 'left'
                }
            },
            text: {
                type: 'text',
                content: {
                    text: '<p>Your text content goes here...</p>',
                    alignment: 'left'
                }
            },
            image: {
                type: 'image',
                content: {
                    src: '',
                    alt: 'Image description',
                    caption: '',
                    alignment: 'center'
                }
            },
            button: {
                type: 'button',
                content: {
                    text: 'Click Me',
                    href: '#',
                    style: 'primary',
                    alignment: 'center'
                }
            },
            columns: {
                type: 'columns',
                content: {
                    columns: ['<p>Column 1 content</p>', '<p>Column 2 content</p>']
                }
            },
            divider: {
                type: 'divider',
                content: {
                    style: 'solid'
                }
            }
        };

        return defaults[type] || defaults.text;
    }

    /**
     * Render all components to the canvas
     */
    renderComponents() {
        if (!this.canvas) return;

        // Hide placeholder if we have components
        const placeholder = this.canvas.querySelector('.canvas-placeholder');
        if (placeholder) {
            placeholder.style.display = this.components.length > 0 ? 'none' : 'block';
        }

        // Clear existing component elements (but keep placeholder)
        const componentElements = this.canvas.querySelectorAll('.component-editor');
        componentElements.forEach(el => el.remove());

        // Render each component
        this.components.forEach((component, index) => {
            const element = this.renderComponent(component, index);
            if (placeholder) {
                this.canvas.insertBefore(element, placeholder);
            } else {
                this.canvas.appendChild(element);
            }
        });
    }

    /**
     * Render a single component
     */
    renderComponent(component, index) {
        const wrapper = document.createElement('div');
        wrapper.className = 'component-editor';
        wrapper.dataset.index = index;
        wrapper.dataset.type = component.type;

        const content = this.generateComponentHtml(component);
        
        wrapper.innerHTML = `
            <div class="component-controls">
                <button type="button" class="btn btn-sm btn-outline-primary" onclick="pageBuilder.editComponent(${index})">
                    <i class="fas fa-edit"></i>
                </button>
                <button type="button" class="btn btn-sm btn-outline-secondary" onclick="pageBuilder.duplicateComponent(${index})">
                    <i class="fas fa-copy"></i>
                </button>
                <button type="button" class="btn btn-sm btn-outline-danger" onclick="pageBuilder.deleteComponent(${index})">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
            <div class="component-content">
                ${content}
            </div>
        `;

        return wrapper;
    }

    /**
     * Generate HTML for a component
     */
    generateComponentHtml(component) {
        switch (component.type) {
            case 'heading':
                return `<${component.content.level} class="text-${component.content.alignment}">${component.content.text}</${component.content.level}>`;
            
            case 'text':
                return `<div class="text-${component.content.alignment}">${component.content.text}</div>`;
            
            case 'image':
                const caption = component.content.caption ? `<p class="mt-2 text-muted"><small>${component.content.caption}</small></p>` : '';
                return `
                    <div class="text-${component.content.alignment}">
                        <img src="${component.content.src || 'https://via.placeholder.com/400x200?text=Image'}" 
                             alt="${component.content.alt}" 
                             class="img-fluid rounded">
                        ${caption}
                    </div>
                `;
            
            case 'button':
                return `
                    <div class="text-${component.content.alignment}">
                        <a href="${component.content.href}" class="btn btn-${component.content.style} btn-lg">
                            ${component.content.text}
                        </a>
                    </div>
                `;
            
            case 'columns':
                const columnHtml = component.content.columns.map(col => 
                    `<div class="col-md-${12 / component.content.columns.length}">${col}</div>`
                ).join('');
                return `<div class="row">${columnHtml}</div>`;
            
            case 'divider':
                return `<hr class="my-4" style="border-color: var(--accent-color); height: 2px;">`;
            
            default:
                return '<p>Unknown component type</p>';
        }
    }

    /**
     * Open component editor modal
     */
    openComponentEditor(index) {
        this.currentEditingIndex = index;
        const component = this.components[index];
        const modal = document.getElementById('componentModal');
        const modalTitle = document.getElementById('componentModalTitle');
        const modalBody = document.getElementById('componentModalBody');

        if (modal && modalTitle && modalBody) {
            modalTitle.textContent = `Edit ${component.type.charAt(0).toUpperCase() + component.type.slice(1)}`;
            modalBody.innerHTML = this.generateComponentEditor(component);
            
            const bootstrapModal = new bootstrap.Modal(modal);
            bootstrapModal.show();
        }
    }

    /**
     * Generate component editor form
     */
    generateComponentEditor(component) {
        switch (component.type) {
            case 'heading':
                return `
                    <div class="mb-3">
                        <label class="form-label">Heading Text</label>
                        <input type="text" class="form-control" id="headingText" value="${component.content.text}">
                    </div>
                    <div class="mb-3">
                        <label class="form-label">Heading Level</label>
                        <select class="form-select" id="headingLevel">
                            <option value="h1" ${component.content.level === 'h1' ? 'selected' : ''}>H1</option>
                            <option value="h2" ${component.content.level === 'h2' ? 'selected' : ''}>H2</option>
                            <option value="h3" ${component.content.level === 'h3' ? 'selected' : ''}>H3</option>
                            <option value="h4" ${component.content.level === 'h4' ? 'selected' : ''}>H4</option>
                            <option value="h5" ${component.content.level === 'h5' ? 'selected' : ''}>H5</option>
                            <option value="h6" ${component.content.level === 'h6' ? 'selected' : ''}>H6</option>
                        </select>
                    </div>
                    <div class="mb-3">
                        <label class="form-label">Alignment</label>
                        <select class="form-select" id="headingAlignment">
                            <option value="left" ${component.content.alignment === 'left' ? 'selected' : ''}>Left</option>
                            <option value="center" ${component.content.alignment === 'center' ? 'selected' : ''}>Center</option>
                            <option value="right" ${component.content.alignment === 'right' ? 'selected' : ''}>Right</option>
                        </select>
                    </div>
                `;

            case 'text':
                return `
                    <div class="mb-3">
                        <label class="form-label">Text Content</label>
                        <textarea class="form-control" id="textContent" rows="6">${component.content.text}</textarea>
                        <small class="text-muted">You can use HTML tags</small>
                    </div>
                    <div class="mb-3">
                        <label class="form-label">Alignment</label>
                        <select class="form-select" id="textAlignment">
                            <option value="left" ${component.content.alignment === 'left' ? 'selected' : ''}>Left</option>
                            <option value="center" ${component.content.alignment === 'center' ? 'selected' : ''}>Center</option>
                            <option value="right" ${component.content.alignment === 'right' ? 'selected' : ''}>Right</option>
                        </select>
                    </div>
                `;

            case 'image':
                return `
                    <div class="mb-3">
                        <label class="form-label">Image URL</label>
                        <div class="input-group">
                            <input type="text" class="form-control" id="imageSrc" value="${component.content.src}">
                            <button type="button" class="btn btn-outline-secondary" onclick="pageBuilder.openMediaLibrary('imageSrc')">
                                <i class="fas fa-image"></i>
                            </button>
                        </div>
                    </div>
                    <div class="mb-3">
                        <label class="form-label">Alt Text</label>
                        <input type="text" class="form-control" id="imageAlt" value="${component.content.alt}">
                    </div>
                    <div class="mb-3">
                        <label class="form-label">Caption (optional)</label>
                        <input type="text" class="form-control" id="imageCaption" value="${component.content.caption}">
                    </div>
                    <div class="mb-3">
                        <label class="form-label">Alignment</label>
                        <select class="form-select" id="imageAlignment">
                            <option value="left" ${component.content.alignment === 'left' ? 'selected' : ''}>Left</option>
                            <option value="center" ${component.content.alignment === 'center' ? 'selected' : ''}>Center</option>
                            <option value="right" ${component.content.alignment === 'right' ? 'selected' : ''}>Right</option>
                        </select>
                    </div>
                `;

            case 'button':
                return `
                    <div class="mb-3">
                        <label class="form-label">Button Text</label>
                        <input type="text" class="form-control" id="buttonText" value="${component.content.text}">
                    </div>
                    <div class="mb-3">
                        <label class="form-label">Link URL</label>
                        <input type="text" class="form-control" id="buttonHref" value="${component.content.href}">
                    </div>
                    <div class="mb-3">
                        <label class="form-label">Button Style</label>
                        <select class="form-select" id="buttonStyle">
                            <option value="primary" ${component.content.style === 'primary' ? 'selected' : ''}>Primary</option>
                            <option value="secondary" ${component.content.style === 'secondary' ? 'selected' : ''}>Secondary</option>
                            <option value="accent" ${component.content.style === 'accent' ? 'selected' : ''}>Accent</option>
                            <option value="outline-primary" ${component.content.style === 'outline-primary' ? 'selected' : ''}>Outline Primary</option>
                        </select>
                    </div>
                    <div class="mb-3">
                        <label class="form-label">Alignment</label>
                        <select class="form-select" id="buttonAlignment">
                            <option value="left" ${component.content.alignment === 'left' ? 'selected' : ''}>Left</option>
                            <option value="center" ${component.content.alignment === 'center' ? 'selected' : ''}>Center</option>
                            <option value="right" ${component.content.alignment === 'right' ? 'selected' : ''}>Right</option>
                        </select>
                    </div>
                `;

            case 'columns':
                const columnInputs = component.content.columns.map((col, idx) => 
                    `<div class="mb-2">
                        <label class="form-label">Column ${idx + 1}</label>
                        <textarea class="form-control" id="column${idx}" rows="3">${col}</textarea>
                    </div>`
                ).join('');
                
                return `
                    <div class="mb-3">
                        <label class="form-label">Number of Columns</label>
                        <select class="form-select" id="columnCount" onchange="pageBuilder.updateColumnInputs(this.value)">
                            <option value="2" ${component.content.columns.length === 2 ? 'selected' : ''}>2 Columns</option>
                            <option value="3" ${component.content.columns.length === 3 ? 'selected' : ''}>3 Columns</option>
                            <option value="4" ${component.content.columns.length === 4 ? 'selected' : ''}>4 Columns</option>
                        </select>
                    </div>
                    <div id="columnInputs">
                        ${columnInputs}
                    </div>
                `;

            default:
                return '<p>No editor available for this component type.</p>';
        }
    }

    /**
     * Update column inputs when column count changes
     */
    updateColumnInputs(count) {
        const container = document.getElementById('columnInputs');
        if (!container) return;

        container.innerHTML = '';
        for (let i = 0; i < count; i++) {
            container.innerHTML += `
                <div class="mb-2">
                    <label class="form-label">Column ${i + 1}</label>
                    <textarea class="form-control" id="column${i}" rows="3"><p>Column ${i + 1} content</p></textarea>
                </div>
            `;
        }
    }

    /**
     * Save component changes from editor
     */
    saveComponent() {
        if (this.currentEditingIndex === null) return;

        const component = this.components[this.currentEditingIndex];
        
        switch (component.type) {
            case 'heading':
                component.content.text = document.getElementById('headingText').value;
                component.content.level = document.getElementById('headingLevel').value;
                component.content.alignment = document.getElementById('headingAlignment').value;
                break;
                
            case 'text':
                component.content.text = document.getElementById('textContent').value;
                component.content.alignment = document.getElementById('textAlignment').value;
                break;
                
            case 'image':
                component.content.src = document.getElementById('imageSrc').value;
                component.content.alt = document.getElementById('imageAlt').value;
                component.content.caption = document.getElementById('imageCaption').value;
                component.content.alignment = document.getElementById('imageAlignment').value;
                break;
                
            case 'button':
                component.content.text = document.getElementById('buttonText').value;
                component.content.href = document.getElementById('buttonHref').value;
                component.content.style = document.getElementById('buttonStyle').value;
                component.content.alignment = document.getElementById('buttonAlignment').value;
                break;
                
            case 'columns':
                const columnCount = parseInt(document.getElementById('columnCount').value);
                component.content.columns = [];
                for (let i = 0; i < columnCount; i++) {
                    const columnInput = document.getElementById(`column${i}`);
                    if (columnInput) {
                        component.content.columns.push(columnInput.value);
                    }
                }
                break;
        }

        this.renderComponents();
        this.currentEditingIndex = null;
    }

    /**
     * Edit component (called from component controls)
     */
    editComponent(index) {
        this.openComponentEditor(index);
    }

    /**
     * Duplicate component
     */
    duplicateComponent(index) {
        const component = JSON.parse(JSON.stringify(this.components[index]));
        this.components.splice(index + 1, 0, component);
        this.renderComponents();
    }

    /**
     * Delete component
     */
    deleteComponent(index) {
        if (confirm('Are you sure you want to delete this component?')) {
            this.components.splice(index, 1);
            this.renderComponents();
        }
    }

    /**
     * Reorder components after drag and drop
     */
    reorderComponents(oldIndex, newIndex) {
        const component = this.components.splice(oldIndex, 1)[0];
        this.components.splice(newIndex, 0, component);
        this.renderComponents();
    }

    /**
     * Open media library modal
     */
    openMediaLibrary(targetInputId) {
        this.mediaTargetInput = targetInputId;
        const mediaModal = document.getElementById('mediaModal');
        if (mediaModal) {
            this.loadMediaLibrary();
            const bootstrapModal = new bootstrap.Modal(mediaModal);
            bootstrapModal.show();
        }
    }

    /**
     * Load media library
     */
    loadMediaLibrary() {
        fetch('/admin/api/images')
            .then(response => response.json())
            .then(images => {
                const mediaLibrary = document.getElementById('mediaLibrary');
                if (!mediaLibrary) return;

                if (images.length === 0) {
                    mediaLibrary.innerHTML = '<p class="text-center text-muted">No images uploaded yet.</p>';
                    return;
                }

                const imageGrid = images.map(image => `
                    <div class="col-md-3 mb-3">
                        <div class="media-item" data-url="${image.url}">
                            <img src="${image.url}" alt="${image.original_filename}" class="img-fluid rounded">
                            <div class="media-overlay">
                                <small>${image.original_filename}</small>
                            </div>
                        </div>
                    </div>
                `).join('');

                mediaLibrary.innerHTML = `<div class="row">${imageGrid}</div>`;

                // Handle media selection
                document.querySelectorAll('.media-item').forEach(item => {
                    item.addEventListener('click', function() {
                        document.querySelectorAll('.media-item').forEach(i => i.classList.remove('selected'));
                        this.classList.add('selected');
                    });
                });
            });
    }

    /**
     * Select media from library
     */
    selectMedia() {
        const selected = document.querySelector('.media-item.selected');
        if (selected && this.mediaTargetInput) {
            const input = document.getElementById(this.mediaTargetInput);
            if (input) {
                input.value = selected.dataset.url;
            }
        }
    }

    /**
     * Save components to hidden form field
     */
    saveComponents() {
        const componentsField = document.querySelector('input[name="components"]');
        if (componentsField) {
            componentsField.value = JSON.stringify(this.components);
        }
    }

    /**
     * Load components from JSON data
     */
    loadComponents(componentsData) {
        try {
            if (typeof componentsData === 'string') {
                this.components = JSON.parse(componentsData);
            } else {
                this.components = componentsData || [];
            }
            this.renderComponents();
        } catch (e) {
            console.error('Error loading components:', e);
            this.components = [];
        }
    }

    /**
     * Generate HTML from components for HTML editor
     */
    generateHtml() {
        const contentField = document.querySelector('textarea[name="content"]');
        if (contentField) {
            const html = this.components.map(component => 
                this.generateComponentHtml(component)
            ).join('\n\n');
            contentField.value = html;
        }
    }

    /**
     * Parse HTML back to components (basic implementation)
     */
    parseHtmlToComponents() {
        // This is a simplified implementation
        // In a real application, you might want a more sophisticated HTML parser
        const contentField = document.querySelector('textarea[name="content"]');
        if (contentField && contentField.value.trim()) {
            // For now, just keep existing components if HTML editor was used
            console.log('HTML to components parsing not fully implemented');
        }
    }

    /**
     * Preview page
     */
    previewPage() {
        this.saveComponents();
        const previewContainer = document.getElementById('pagePreview');
        if (previewContainer) {
            const html = this.components.map(component => 
                this.generateComponentHtml(component)
            ).join('\n');
            previewContainer.innerHTML = html || '<p class="text-muted">No content to preview</p>';
        }
    }
}

// Setup save component handler
document.addEventListener('DOMContentLoaded', function() {
    const saveComponentBtn = document.getElementById('saveComponent');
    if (saveComponentBtn) {
        saveComponentBtn.addEventListener('click', function() {
            if (window.pageBuilder) {
                window.pageBuilder.saveComponent();
                const modal = bootstrap.Modal.getInstance(document.getElementById('componentModal'));
                if (modal) modal.hide();
            }
        });
    }

    const selectMediaBtn = document.getElementById('selectMedia');
    if (selectMediaBtn) {
        selectMediaBtn.addEventListener('click', function() {
            if (window.pageBuilder) {
                window.pageBuilder.selectMedia();
                const modal = bootstrap.Modal.getInstance(document.getElementById('mediaModal'));
                if (modal) modal.hide();
            }
        });
    }
});

// Add CSS for page builder
const pageBuilderCSS = `
    .component-editor {
        border: 1px solid var(--admin-border);
        border-radius: 8px;
        padding: 1rem;
        margin-bottom: 1rem;
        position: relative;
        background: var(--admin-card-bg);
        transition: all 0.3s ease;
    }
    
    .component-editor:hover {
        border-color: var(--admin-accent);
        box-shadow: 0 2px 10px rgba(255, 215, 0, 0.1);
    }
    
    .component-controls {
        position: absolute;
        top: 0.5rem;
        right: 0.5rem;
        display: flex;
        gap: 0.25rem;
        opacity: 0;
        transition: opacity 0.3s ease;
    }
    
    .component-editor:hover .component-controls {
        opacity: 1;
    }
    
    .component-content {
        margin-top: 0.5rem;
    }
    
    .media-item {
        position: relative;
        cursor: pointer;
        border: 2px solid transparent;
        border-radius: 8px;
        overflow: hidden;
        transition: all 0.3s ease;
    }
    
    .media-item:hover,
    .media-item.selected {
        border-color: var(--admin-accent);
        transform: scale(1.05);
    }
    
    .media-overlay {
        position: absolute;
        bottom: 0;
        left: 0;
        right: 0;
        background: rgba(0, 0, 0, 0.7);
        color: white;
        padding: 0.5rem;
        font-size: 0.8rem;
        opacity: 0;
        transition: opacity 0.3s ease;
    }
    
    .media-item:hover .media-overlay {
        opacity: 1;
    }
    
    .sortable-ghost {
        opacity: 0.5;
    }
    
    .sortable-chosen {
        transform: rotate(5deg);
    }
    
    .sortable-drag {
        transform: rotate(10deg);
    }
`;

// Add the CSS to the page
const style = document.createElement('style');
style.textContent = pageBuilderCSS;
document.head.appendChild(style);

// Export for global use
window.PageBuilder = PageBuilder;
