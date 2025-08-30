from datetime import datetime
from app import db
from flask_login import UserMixin
from sqlalchemy import Text, JSON

class Admin(UserMixin, db.Model):
    __tablename__ = 'admins'
    
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(256), nullable=False)
    role = db.Column(db.String(50), default='admin')  # admin, super_admin
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    last_login = db.Column(db.DateTime)
    
    def __repr__(self):
        return f'<Admin {self.username}>'

class SiteSettings(db.Model):
    __tablename__ = 'site_settings'
    
    id = db.Column(db.Integer, primary_key=True)
    site_name = db.Column(db.String(100), default='NightshadesBloom')
    site_description = db.Column(Text)
    logo_url = db.Column(db.String(255))
    favicon_url = db.Column(db.String(255))
    primary_color = db.Column(db.String(7), default='#4B0082')
    secondary_color = db.Column(db.String(7), default='#8B008B')
    accent_color = db.Column(db.String(7), default='#FFD700')
    text_color = db.Column(db.String(7), default='#FFFFFF')
    background_color = db.Column(db.String(7), default='#000000')
    link_color = db.Column(db.String(7), default='#DDA0DD')
    gradient_enabled = db.Column(db.Boolean, default=False)
    gradient_primary = db.Column(db.String(7), default='#4B0082')
    gradient_secondary = db.Column(db.String(7), default='#8B008B')
    custom_css = db.Column(Text)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class Page(db.Model):
    __tablename__ = 'pages'
    
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    slug = db.Column(db.String(200), unique=True, nullable=False)
    content = db.Column(Text)
    components = db.Column(Text)  # JSON string of page components
    meta_description = db.Column(db.String(300))
    is_published = db.Column(db.Boolean, default=True)
    show_in_nav = db.Column(db.Boolean, default=True)
    nav_order = db.Column(db.Integer, default=0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    created_by = db.Column(db.Integer, db.ForeignKey('admins.id'))
    
    creator = db.relationship('Admin', backref='pages')
    
    def __repr__(self):
        return f'<Page {self.title}>'

class MenuItem(db.Model):
    __tablename__ = 'menu_items'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(200), nullable=False)
    description = db.Column(Text)
    price = db.Column(db.Float)
    category = db.Column(db.String(100))
    image_url = db.Column(db.String(255))
    ingredients = db.Column(Text)
    dietary_info = db.Column(db.String(200))  # vegetarian, vegan, gluten-free, etc.
    is_available = db.Column(db.Boolean, default=True)
    is_special = db.Column(db.Boolean, default=False)
    order_index = db.Column(db.Integer, default=0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def __repr__(self):
        return f'<MenuItem {self.name}>'


class StaffMember(db.Model):
    __tablename__ = 'staff_members'

    id = db.Column(db.Integer, primary_key=True)
    character_name = db.Column(db.String(200), nullable=False)
    role = db.Column(db.String(100))
    bio = db.Column(Text)
    image_url = db.Column(db.String(255))
    social_links = db.Column(Text)  # JSON string
    is_active = db.Column(db.Boolean, default=True)
    order_index = db.Column(db.Integer, default=0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    alt_characters = db.relationship('AltCharacter', backref='main_character', lazy=True, cascade='all, delete-orphan')


class AltCharacter(db.Model):
    __tablename__ = 'alt_characters'

    id = db.Column(db.Integer, primary_key=True)
    staff_member_id = db.Column(db.Integer, db.ForeignKey('staff_members.id'), nullable=False)
    character_name = db.Column(db.String(200), nullable=False)
    bio = db.Column(Text)
    image_url = db.Column(db.String(255))
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class Upload(db.Model):
    __tablename__ = 'uploads'
    
    id = db.Column(db.Integer, primary_key=True)
    filename = db.Column(db.String(255), nullable=False)
    original_filename = db.Column(db.String(255), nullable=False)
    file_path = db.Column(db.String(500), nullable=False)
    file_url = db.Column(db.String(500), nullable=False)
    file_size = db.Column(db.Integer)
    mime_type = db.Column(db.String(100))
    alt_text = db.Column(db.String(500))
    uploaded_by = db.Column(db.Integer, db.ForeignKey('admins.id'))
    uploaded_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    uploader = db.relationship('Admin', backref='uploads')
    
    def __repr__(self):
        return f'<Upload {self.original_filename}>'

class MenuTemplate(db.Model):
    __tablename__ = 'menu_templates'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(200), nullable=False)
    template_type = db.Column(db.String(50), nullable=False)  # food, drink, special
    html_template = db.Column(Text, nullable=False)
    css_styles = db.Column(Text)
    is_default = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def __repr__(self):
        return f'<MenuTemplate {self.name}>'
