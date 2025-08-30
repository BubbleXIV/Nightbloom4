import os
import uuid
from PIL import Image
from werkzeug.utils import secure_filename

ALLOWED_EXTENSIONS = {'txt', 'pdf', 'png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'}

def allowed_file(filename):
    """Check if file extension is allowed"""
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def resize_image(file_path, max_size=(1200, 1200)):
    """Resize image while maintaining aspect ratio"""
    try:
        with Image.open(file_path) as img:
            # Convert RGBA to RGB if necessary
            if img.mode in ('RGBA', 'LA', 'P'):
                img = img.convert('RGB')
            
            # Calculate new size maintaining aspect ratio
            img.thumbnail(max_size, Image.Resampling.LANCZOS)
            
            # Save the resized image
            img.save(file_path, optimize=True, quality=85)
            return True
    except Exception as e:
        print(f"Error resizing image: {e}")
        return False

def get_contrast_color(hex_color):
    """Get contrasting color (black or white) for given hex color"""
    # Remove # if present
    hex_color = hex_color.lstrip('#')
    
    # Convert to RGB
    r = int(hex_color[0:2], 16)
    g = int(hex_color[2:4], 16)
    b = int(hex_color[4:6], 16)
    
    # Calculate luminance
    luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255
    
    # Return black or white based on luminance
    return '#000000' if luminance > 0.5 else '#FFFFFF'

def generate_unique_filename(original_filename):
    """Generate a unique filename while preserving the extension"""
    filename = secure_filename(original_filename)
    name, ext = os.path.splitext(filename)
    unique_name = f"{uuid.uuid4()}{ext}"
    return unique_name

def slugify(text):
    """Convert text to URL-friendly slug"""
    import re
    # Convert to lowercase and replace spaces with hyphens
    slug = re.sub(r'[^\w\s-]', '', text.lower())
    slug = re.sub(r'[-\s]+', '-', slug)
    return slug.strip('-')

def hex_to_rgb(hex_color):
    """Convert hex color to RGB tuple"""
    hex_color = hex_color.lstrip('#')
    return tuple(int(hex_color[i:i+2], 16) for i in (0, 2, 4))

def rgb_to_hex(rgb):
    """Convert RGB tuple to hex color"""
    return '#{:02x}{:02x}{:02x}'.format(*rgb)

def lighten_color(hex_color, factor=0.2):
    """Lighten a hex color by a given factor"""
    rgb = hex_to_rgb(hex_color)
    lightened = tuple(min(255, int(c + (255 - c) * factor)) for c in rgb)
    return rgb_to_hex(lightened)

def darken_color(hex_color, factor=0.2):
    """Darken a hex color by a given factor"""
    rgb = hex_to_rgb(hex_color)
    darkened = tuple(max(0, int(c * (1 - factor))) for c in rgb)
    return rgb_to_hex(darkened)
