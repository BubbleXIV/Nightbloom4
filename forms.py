from flask_wtf import FlaskForm
from flask_wtf.file import FileField, FileAllowed
from wtforms import StringField, TextAreaField, BooleanField, SelectField, FloatField, IntegerField, PasswordField, HiddenField
from wtforms.validators import DataRequired, Email, Length, Optional, NumberRange, ValidationError
from wtforms.widgets import TextArea, Input
from models import Admin, Page

class ColorField(StringField):
    """Custom color picker field"""
    def __init__(self, label=None, validators=None, **kwargs):
        super(ColorField, self).__init__(label, validators, **kwargs)

class LoginForm(FlaskForm):
    username = StringField('Username', validators=[DataRequired(), Length(min=4, max=25)])
    password = PasswordField('Password', validators=[DataRequired()])
    remember_me = BooleanField('Remember Me')

class ThemeForm(FlaskForm):
    site_name = StringField('Site Name', validators=[DataRequired(), Length(max=100)])
    site_description = TextAreaField('Site Description')
    primary_color = ColorField('Primary Color', validators=[DataRequired()], default='#4B0082')
    secondary_color = ColorField('Secondary Color', validators=[DataRequired()], default='#8B008B')
    accent_color = ColorField('Accent Color', validators=[DataRequired()], default='#FFD700')
    text_color = ColorField('Text Color', validators=[DataRequired()], default='#FFFFFF')
    background_color = ColorField('Background Color', validators=[DataRequired()], default='#000000')
    link_color = ColorField('Link Color', validators=[DataRequired()], default='#DDA0DD')
    gradient_enabled = BooleanField('Enable Gradient Theme')
    gradient_primary = ColorField('Gradient Primary Color', default='#4B0082')
    gradient_secondary = ColorField('Gradient Secondary Color', default='#8B008B')
    custom_css = TextAreaField('Custom CSS')

class PageForm(FlaskForm):
    title = StringField('Title', validators=[DataRequired(), Length(max=200)])
    slug = StringField('URL Slug', validators=[DataRequired(), Length(max=200)])
    content = TextAreaField('Content')
    components = HiddenField('Components')
    meta_description = StringField('Meta Description', validators=[Length(max=300)])
    is_published = BooleanField('Published', default=True)
    show_in_nav = BooleanField('Show in Navigation', default=True)
    nav_order = IntegerField('Navigation Order', validators=[Optional(), NumberRange(min=0)], default=0)
    
    def validate_slug(self, field):
        # Check if slug already exists (exclude current page if editing)
        existing_page = Page.query.filter_by(slug=field.data).first()
        if existing_page and (not hasattr(self, 'page_id') or existing_page.id != self.page_id):
            raise ValidationError('This URL slug is already in use. Please choose a different one.')

class MenuItemForm(FlaskForm):
    name = StringField('Name', validators=[DataRequired(), Length(max=200)])
    description = TextAreaField('Description')
    price = FloatField('Price', validators=[Optional(), NumberRange(min=0)])
    category = StringField('Category', validators=[Length(max=100)])
    image_url = StringField('Image URL', validators=[Length(max=255)])
    ingredients = TextAreaField('Ingredients')
    dietary_info = StringField('Dietary Info', validators=[Length(max=200)])
    is_available = BooleanField('Available', default=True)
    is_special = BooleanField('Special Item', default=False)
    order_index = IntegerField('Order', validators=[Optional(), NumberRange(min=0)], default=0)

class StaffMemberForm(FlaskForm):
    character_name = StringField('Character Name', validators=[DataRequired(), Length(max=200)])
    role = StringField('Role', validators=[Length(max=100)])
    bio = TextAreaField('Bio')
    image_url = StringField('Image URL', validators=[Length(max=255)])
    social_links = TextAreaField('Social Links (JSON)')
    is_active = BooleanField('Active', default=True)
    order_index = IntegerField('Order', validators=[Optional(), NumberRange(min=0)], default=0)
class AltCharacterForm(FlaskForm):
    character_name = StringField('Alt Character Name', validators=[DataRequired(), Length(max=200)])
    bio = TextAreaField('Alt Bio')
    image_url = StringField('Alt Image URL', validators=[Length(max=255)])
    is_active = BooleanField('Active', default=True)

class AdminForm(FlaskForm):
    username = StringField('Username', validators=[DataRequired(), Length(min=4, max=25)])
    email = StringField('Email', validators=[DataRequired(), Email(), Length(max=120)])
    password = PasswordField('Password', validators=[Length(min=6, max=128)])
    role = SelectField('Role', choices=[('admin', 'Admin'), ('super_admin', 'Super Admin')], default='admin')
    is_active = BooleanField('Active', default=True)
    
    def validate_username(self, field):
        # Check if username already exists (exclude current admin if editing)
        existing_admin = Admin.query.filter_by(username=field.data).first()
        if existing_admin and (not hasattr(self, 'admin_id') or existing_admin.id != self.admin_id):
            raise ValidationError('Username already exists. Please choose a different one.')
    
    def validate_email(self, field):
        # Check if email already exists (exclude current admin if editing)
        existing_admin = Admin.query.filter_by(email=field.data).first()
        if existing_admin and (not hasattr(self, 'admin_id') or existing_admin.id != self.admin_id):
            raise ValidationError('Email already exists. Please choose a different one.')

class UploadForm(FlaskForm):
    image_file = FileField('Image', validators=[
        DataRequired(),
        FileAllowed(['jpg', 'jpeg', 'png', 'gif', 'webp'], 'Images only!')
    ])
    alt_text = StringField('Alt Text', validators=[Length(max=500)])
