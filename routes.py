import os
import uuid
import json
from datetime import datetime
from flask import Blueprint, render_template, request, redirect, url_for, flash, jsonify, current_app, send_from_directory
from flask_login import login_user, logout_user, login_required, current_user
from werkzeug.security import check_password_hash, generate_password_hash
from werkzeug.utils import secure_filename
from PIL import Image
from app import db
from models import Admin, SiteSettings, Page, MenuItem, StaffMember, Upload, MenuTemplate
from forms import LoginForm, ThemeForm, PageForm, MenuItemForm, StaffMemberForm, AdminForm, UploadForm
from utils import allowed_file, resize_image, get_contrast_color, slugify

# Create blueprints
main = Blueprint('main', __name__)
admin = Blueprint('admin', __name__)

# Context processor to inject navigation pages and settings
@main.app_context_processor
def inject_nav_data():
    settings = SiteSettings.query.first()
    # Get pages for navigation, ordered by nav_order first, then title
    nav_pages = Page.query.filter_by(
        is_published=True,
        show_in_nav=True
    ).order_by(
        Page.nav_order.asc(),
        Page.title.asc()
    ).all()

    return dict(settings=settings, nav_pages=nav_pages)

@admin.app_context_processor
def inject_admin_data():
    settings = SiteSettings.query.first()
    return dict(settings=settings)

# Main site routes
@main.route('/')
def index():
    settings = SiteSettings.query.first()
    page = Page.query.filter_by(slug='home').first()
    return render_template('index.html', settings=settings, page=page)

@main.route('/<slug>')
def page(slug):
    settings = SiteSettings.query.first()
    page = Page.query.filter_by(slug=slug, is_published=True).first()
    if not page:
        flash('Page not found', 'error')
        return redirect(url_for('main.index'))
    return render_template('index.html', settings=settings, page=page)

@main.route('/menu')
def menu():
    settings = SiteSettings.query.first()
    menu_items = MenuItem.query.filter_by(is_available=True).order_by(MenuItem.category, MenuItem.order_index).all()
    categories = db.session.query(MenuItem.category).distinct().all()
    categories = [cat[0] for cat in categories if cat[0]]
    return render_template('menu.html', settings=settings, menu_items=menu_items, categories=categories)

@main.route('/staff')
def staff():
    settings = SiteSettings.query.first()
    staff_members = StaffMember.query.filter_by(is_active=True).order_by(StaffMember.order_index).all()
    return render_template('staff.html', settings=settings, staff_members=staff_members)

@main.route('/about')
def about():
    settings = SiteSettings.query.first()
    page = Page.query.filter_by(slug='about').first()
    return render_template('about.html', settings=settings, page=page)

@main.route('/contact')
def contact():
    settings = SiteSettings.query.first()
    return render_template('contact.html', settings=settings)

# Admin routes
@admin.route('/login', methods=['GET', 'POST'])
def login():
    if current_user.is_authenticated:
        return redirect(url_for('admin.dashboard'))
    
    form = LoginForm()
    if form.validate_on_submit():
        admin_user = Admin.query.filter_by(username=form.username.data).first()
        if admin_user and check_password_hash(admin_user.password_hash, form.password.data) and admin_user.is_active:
            login_user(admin_user, remember=form.remember_me.data)
            admin_user.last_login = datetime.utcnow()
            db.session.commit()
            return redirect(url_for('admin.dashboard'))
        flash('Invalid username or password', 'danger')
    
    return render_template('admin/login.html', form=form)

@admin.route('/logout')
@login_required
def logout():
    logout_user()
    flash('You have been logged out', 'info')
    return redirect(url_for('admin.login'))

@admin.route('/')
@admin.route('/dashboard')
@login_required
def dashboard():
    settings = SiteSettings.query.first()
    page_count = Page.query.count()
    menu_count = MenuItem.query.count()
    staff_count = StaffMember.query.count()
    upload_count = Upload.query.count()
    
    stats = {
        'pages': page_count,
        'menu_items': menu_count,
        'staff_members': staff_count,
        'uploads': upload_count
    }
    
    recent_pages = Page.query.order_by(Page.updated_at.desc()).limit(5).all()
    
    return render_template('admin/dashboard.html', settings=settings, stats=stats, recent_pages=recent_pages)


@admin.route('/theme', methods=['GET', 'POST'])
@login_required
def theme():
    settings = SiteSettings.query.first()
    if not settings:
        settings = SiteSettings()
        db.session.add(settings)
        db.session.commit()
    form = ThemeForm(obj=settings)

    if form.validate_on_submit():
        try:
            form.populate_obj(settings)
            settings.updated_at = datetime.utcnow()
            db.session.commit()
            flash('Theme settings updated successfully!', 'success')
            return redirect(url_for('admin.theme'))
        except Exception as e:
            db.session.rollback()
            current_app.logger.error(f"Theme update error: {e}")
            flash('Error updating theme settings. Please try again.', 'error')

    return render_template('admin/theme.html', form=form, settings=settings)

@admin.route('/pages')
@login_required
def pages():
    settings = SiteSettings.query.first()
    pages = Page.query.order_by(Page.nav_order, Page.title).all()
    return render_template('admin/pages.html', settings=settings, pages=pages)

@admin.route('/pages/new', methods=['GET', 'POST'])
@admin.route('/pages/<int:page_id>/edit', methods=['GET', 'POST'])
@login_required
def page_editor(page_id=None):
    settings = SiteSettings.query.first()
    page = Page.query.get(page_id) if page_id else None
    form = PageForm(obj=page)
    
    # Set page_id for form validation
    if page:
        form.page_id = page.id
    
    if form.validate_on_submit():
        if page:
            form.populate_obj(page)
            page.updated_at = datetime.utcnow()
            flash('Page updated successfully!', 'success')
        else:
            page = Page()
            form.populate_obj(page)
            page.created_by = current_user.id
            db.session.add(page)
            flash('Page created successfully!', 'success')
        
        # If slug is empty, generate from title
        if not page.slug:
            page.slug = slugify(page.title)
        
        db.session.commit()
        return redirect(url_for('admin.pages'))
    
    return render_template('admin/page_editor.html', form=form, page=page, settings=settings)

@admin.route('/pages/<int:page_id>/delete', methods=['POST'])
@login_required
def delete_page(page_id):
    page = Page.query.get_or_404(page_id)
    db.session.delete(page)
    db.session.commit()
    flash('Page deleted successfully!', 'success')
    return redirect(url_for('admin.pages'))

@admin.route('/images')
@login_required
def images():
    settings = SiteSettings.query.first()
    uploads = Upload.query.order_by(Upload.uploaded_at.desc()).all()
    return render_template('admin/images.html', settings=settings, uploads=uploads)

@admin.route('/images/upload', methods=['POST'])
@login_required
def upload_image():
    if 'image_file' not in request.files:
        return jsonify({'success': False, 'error': 'No file provided'})
    
    file = request.files['image_file']
    if file.filename == '':
        return jsonify({'success': False, 'error': 'No file selected'})
    
    if file and allowed_file(file.filename):
        try:
            # Generate unique filename
            filename = str(uuid.uuid4()) + '.' + file.filename.rsplit('.', 1)[1].lower()
            file_path = os.path.join(current_app.config['UPLOAD_FOLDER'], filename)
            
            # Save and resize image
            file.save(file_path)
            resize_image(file_path, max_size=(1200, 1200))
            
            # Create upload record
            upload = Upload(
                filename=filename,
                original_filename=secure_filename(file.filename),
                file_path=file_path,
                file_url=url_for('static', filename=f'uploads/{filename}'),
                file_size=os.path.getsize(file_path),
                mime_type=file.content_type,
                alt_text=request.form.get('alt_text', ''),
                uploaded_by=current_user.id
            )
            db.session.add(upload)
            db.session.commit()
            
            return jsonify({
                'success': True,
                'url': upload.file_url,
                'id': upload.id
            })
            
        except Exception as e:
            current_app.logger.error(f"Upload error: {e}")
            return jsonify({'success': False, 'error': 'Upload failed'})
    
    return jsonify({'success': False, 'error': 'Invalid file type'})

@admin.route('/images/<int:upload_id>/delete', methods=['POST'])
@login_required
def delete_image(upload_id):
    upload = Upload.query.get_or_404(upload_id)
    try:
        # Delete file from filesystem
        if os.path.exists(upload.file_path):
            os.remove(upload.file_path)
        
        # Delete database record
        db.session.delete(upload)
        db.session.commit()
        
        return jsonify({'success': True})
        
    except Exception as e:
        current_app.logger.error(f"Delete error: {e}")
        return jsonify({'success': False, 'error': 'Delete failed'})

@admin.route('/menu')
@login_required
def menu_editor():
    settings = SiteSettings.query.first()
    menu_items = MenuItem.query.order_by(MenuItem.category, MenuItem.order_index).all()
    categories = db.session.query(MenuItem.category).distinct().all()
    categories = [cat[0] for cat in categories if cat[0]]
    return render_template('admin/menu_editor.html', settings=settings, menu_items=menu_items, categories=categories)


@admin.route('/menu/new', methods=['GET', 'POST'])
@admin.route('/menu/<int:item_id>/edit', methods=['GET', 'POST'])
@login_required
def edit_menu_item(item_id=None):
    settings = SiteSettings.query.first()
    item = MenuItem.query.get(item_id) if item_id else None
    form = MenuItemForm(obj=item)

    if form.validate_on_submit():
        if item:
            form.populate_obj(item)
            item.updated_at = datetime.utcnow()
            flash('Menu item updated successfully!', 'success')
        else:
            item = MenuItem()
            form.populate_obj(item)
            db.session.add(item)
            flash('Menu item created successfully!', 'success')

        db.session.commit()
        return redirect(url_for('admin.menu_editor'))

    menu_items = MenuItem.query.order_by(MenuItem.category, MenuItem.order_index).all()
    categories = db.session.query(MenuItem.category).distinct().all()
    categories = [cat[0] for cat in categories if cat[0]]

    return render_template('admin/menu_editor.html',
                           form=form,
                           item=item,
                           settings=settings,
                           menu_items=menu_items,
                           categories=categories)

@admin.route('/menu/<int:item_id>/delete', methods=['POST'])
@login_required
def delete_menu_item(item_id):
    item = MenuItem.query.get_or_404(item_id)
    db.session.delete(item)
    db.session.commit()
    flash('Menu item deleted successfully!', 'success')
    return redirect(url_for('admin.menu_editor'))

@admin.route('/staff')
@login_required
def staff_editor():
    settings = SiteSettings.query.first()
    staff_members = StaffMember.query.order_by(StaffMember.order_index).all()
    return render_template('admin/staff_editor.html', settings=settings, staff_members=staff_members)

@admin.route('/staff/new', methods=['GET', 'POST'])
@admin.route('/staff/<int:staff_id>/edit', methods=['GET', 'POST'])
@login_required
def edit_staff_member(staff_id=None):
    settings = SiteSettings.query.first()
    staff_member = StaffMember.query.get(staff_id) if staff_id else None
    form = StaffMemberForm(obj=staff_member)
    
    if form.validate_on_submit():
        if staff_member:
            form.populate_obj(staff_member)
            staff_member.updated_at = datetime.utcnow()
            flash('Staff member updated successfully!', 'success')
        else:
            staff_member = StaffMember()
            form.populate_obj(staff_member)
            db.session.add(staff_member)
            flash('Staff member created successfully!', 'success')
        
        db.session.commit()
        return redirect(url_for('admin.staff_editor'))
    
    return render_template('admin/staff_editor.html', form=form, staff_member=staff_member, settings=settings)

@admin.route('/staff/<int:staff_id>/delete', methods=['POST'])
@login_required
def delete_staff_member(staff_id):
    staff_member = StaffMember.query.get_or_404(staff_id)
    db.session.delete(staff_member)
    db.session.commit()
    flash('Staff member deleted successfully!', 'success')
    return redirect(url_for('admin.staff_editor'))

@admin.route('/admins')
@login_required
def admins():
    if current_user.role != 'super_admin':
        flash('Access denied', 'danger')
        return redirect(url_for('admin.dashboard'))
    
    settings = SiteSettings.query.first()
    admin_users = Admin.query.order_by(Admin.created_at).all()
    return render_template('admin/admins.html', settings=settings, admin_users=admin_users)

@admin.route('/admins/new', methods=['GET', 'POST'])
@admin.route('/admins/<int:admin_id>/edit', methods=['GET', 'POST'])
@login_required
def edit_admin(admin_id=None):
    if current_user.role != 'super_admin':
        flash('Access denied', 'danger')
        return redirect(url_for('admin.dashboard'))
    
    settings = SiteSettings.query.first()
    admin_user = Admin.query.get(admin_id) if admin_id else None
    form = AdminForm(obj=admin_user)
    
    # Set admin_id for form validation
    if admin_user:
        form.admin_id = admin_user.id
    
    if form.validate_on_submit():
        if admin_user:
            form.populate_obj(admin_user)
            if form.password.data:
                admin_user.password_hash = generate_password_hash(form.password.data)
            flash('Admin updated successfully!', 'success')
        else:
            admin_user = Admin()
            form.populate_obj(admin_user)
            admin_user.password_hash = generate_password_hash(form.password.data)
            db.session.add(admin_user)
            flash('Admin created successfully!', 'success')
        
        db.session.commit()
        return redirect(url_for('admin.admins'))
    
    return render_template('admin/admins.html', form=form, admin_user=admin_user, settings=settings)

@admin.route('/admins/<int:admin_id>/delete', methods=['POST'])
@login_required
def delete_admin(admin_id):
    if current_user.role != 'super_admin' or admin_id == current_user.id:
        flash('Cannot delete this admin', 'danger')
        return redirect(url_for('admin.admins'))
    
    admin_user = Admin.query.get_or_404(admin_id)
    db.session.delete(admin_user)
    db.session.commit()
    flash('Admin deleted successfully!', 'success')
    return redirect(url_for('admin.admins'))

@admin.route('/settings', methods=['GET', 'POST'])
@login_required
def settings():
    settings_obj = SiteSettings.query.first()
    if not settings_obj:
        settings_obj = SiteSettings()
        db.session.add(settings_obj)
        db.session.commit()
    
    if request.method == 'POST':
        # Handle logo upload
        if 'logo' in request.files:
            file = request.files['logo']
            if file and allowed_file(file.filename):
                filename = str(uuid.uuid4()) + '.' + file.filename.rsplit('.', 1)[1].lower()
                file_path = os.path.join(current_app.config['UPLOAD_FOLDER'], filename)
                file.save(file_path)
                resize_image(file_path, max_size=(300, 100))
                settings_obj.logo_url = url_for('static', filename=f'uploads/{filename}')
        
        # Handle favicon upload
        if 'favicon' in request.files:
            file = request.files['favicon']
            if file and allowed_file(file.filename):
                filename = str(uuid.uuid4()) + '.' + file.filename.rsplit('.', 1)[1].lower()
                file_path = os.path.join(current_app.config['UPLOAD_FOLDER'], filename)
                file.save(file_path)
                resize_image(file_path, max_size=(32, 32))
                settings_obj.favicon_url = url_for('static', filename=f'uploads/{filename}')
        
        # Update other settings
        settings_obj.site_name = request.form.get('site_name', settings_obj.site_name)
        settings_obj.site_description = request.form.get('site_description', settings_obj.site_description)
        settings_obj.updated_at = datetime.utcnow()
        
        db.session.commit()
        flash('Settings updated successfully!', 'success')
        return redirect(url_for('admin.settings'))
    
    return render_template('admin/settings.html', settings=settings_obj)

# API routes for AJAX
@admin.route('/api/images')
@login_required
def api_images():
    uploads = Upload.query.order_by(Upload.uploaded_at.desc()).all()
    return jsonify([{
        'id': upload.id,
        'url': upload.file_url,
        'original_filename': upload.original_filename,
        'uploaded_at': upload.uploaded_at.isoformat()
    } for upload in uploads])

@admin.route('/api/pages/reorder', methods=['POST'])
@login_required
def reorder_pages():
    """Handle page reordering via AJAX"""
    try:
        page_orders = request.json.get('pages', [])
        for item in page_orders:
            page = Page.query.get(item['id'])
            if page:
                page.nav_order = item['order']
        
        db.session.commit()
        return jsonify({'success': True})
    except Exception as e:
        current_app.logger.error(f"Reorder error: {e}")
        return jsonify({'success': False, 'error': str(e)})


@admin.route('/upload-image', methods=['POST'])
@login_required
def upload_image():
    try:
        # Check if it's a file upload or URL
        if 'image_file' in request.files and request.files['image_file'].filename:
            file = request.files['image_file']
            if file and allowed_file(file.filename):
                # Generate unique filename
                filename = str(uuid.uuid4()) + '.' + file.filename.rsplit('.', 1)[1].lower()
                file_path = os.path.join(current_app.config['UPLOAD_FOLDER'], filename)

                # Save and resize image
                file.save(file_path)
                resize_image(file_path, max_size=(1200, 1200))

                # Create upload record
                upload = Upload(
                    filename=filename,
                    original_filename=secure_filename(file.filename),
                    file_path=file_path,
                    file_url=url_for('static', filename=f'uploads/{filename}'),
                    file_size=os.path.getsize(file_path),
                    mime_type=file.content_type,
                    alt_text=request.form.get('alt_text', ''),
                    uploaded_by=current_user.id
                )
                db.session.add(upload)
                db.session.commit()

                return jsonify({
                    'success': True,
                    'url': upload.file_url,
                    'id': upload.id
                })

        elif 'image_url' in request.form and request.form['image_url']:
            # Handle URL input
            image_url = request.form['image_url']
            # Basic URL validation
            if image_url.startswith(('http://', 'https://')):
                return jsonify({
                    'success': True,
                    'url': image_url,
                    'id': None
                })
            else:
                return jsonify({'success': False, 'error': 'Invalid URL format'})

        return jsonify({'success': False, 'error': 'No file or URL provided'})

    except Exception as e:
        current_app.logger.error(f"Upload error: {e}")
        return jsonify({'success': False, 'error': 'Upload failed'})
