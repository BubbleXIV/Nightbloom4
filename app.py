import os
import logging
from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_login import LoginManager
from sqlalchemy.orm import DeclarativeBase
from werkzeug.middleware.proxy_fix import ProxyFix

# Configure logging
logging.basicConfig(level=logging.DEBUG)

class Base(DeclarativeBase):
    pass

db = SQLAlchemy(model_class=Base)
login_manager = LoginManager()

def create_app():
    # Create the app
    app = Flask(__name__)
    app.secret_key = os.environ.get("SESSION_SECRET", "dev-secret-key-change-in-production")
    app.wsgi_app = ProxyFix(app.wsgi_app, x_proto=1, x_host=1)  # needed for url_for to generate with https
    
    # Configure the database
    app.config["SQLALCHEMY_DATABASE_URI"] = os.environ.get("DATABASE_URL", "sqlite:///nightshadesbloom.db")
    app.config["SQLALCHEMY_ENGINE_OPTIONS"] = {
        "pool_recycle": 300,
        "pool_pre_ping": True,
    }
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
    
    # File upload configuration
    app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max file size
    app.config['UPLOAD_FOLDER'] = os.path.join(app.static_folder, 'uploads')
    
    # Ensure upload directory exists
    os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)
    
    # Initialize extensions
    db.init_app(app)
    login_manager.init_app(app)
    login_manager.login_view = 'admin.login'
    login_manager.login_message_category = 'info'
    
    @login_manager.user_loader
    def load_user(user_id):
        from models import Admin
        return Admin.query.get(int(user_id))
    
    with app.app_context():
        # Import models to ensure they're registered
        import models
        
        # Create all tables
        db.create_all()
        
        # Create default admin if none exists
        from models import Admin, SiteSettings, Page
        from werkzeug.security import generate_password_hash
        
        if not Admin.query.first():
            default_admin = Admin(
                username='admin',
                email='admin@nightshadesbloom.com',
                password_hash=generate_password_hash('admin123'),
                role='super_admin',
                is_active=True
            )
            db.session.add(default_admin)
            db.session.commit()
            app.logger.info("Created default admin user: admin/admin123")
        
        # Create default site settings if none exist
        if not SiteSettings.query.first():
            default_settings = SiteSettings(
                site_name='NightshadesBloom',
                site_description='Where mystical dreams bloom into reality',
                primary_color='#4B0082',
                secondary_color='#8B008B',
                accent_color='#FFD700',
                text_color='#FFFFFF',
                background_color='#000000',
                link_color='#DDA0DD'
            )
            db.session.add(default_settings)
            db.session.commit()
        
        # Create default pages if none exist
        if not Page.query.filter_by(slug='home').first():
            home_page = Page(
                title='Home',
                slug='home',
                content='<h2>Welcome to NightshadesBloom</h2><p>Where mystical dreams bloom into reality.</p>',
                is_published=True,
                show_in_nav=True,
                nav_order=1,
                created_by=1
            )
            db.session.add(home_page)
        
        if not Page.query.filter_by(slug='about').first():
            about_page = Page(
                title='About',
                slug='about',
                content='<h2>About Us</h2><p>Learn more about our mystical establishment.</p>',
                is_published=True,
                show_in_nav=True,
                nav_order=5,
                created_by=1
            )
            db.session.add(about_page)
        
        db.session.commit()
    
    # Register blueprints
    from routes import main, admin
    app.register_blueprint(main)
    app.register_blueprint(admin, url_prefix='/admin')
    
    return app

app = create_app()

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
