from flask import Flask
from flask_cors import CORS

from .config import Config
from .models import db


def error_json(code, message):
    """Create the same JSON error shape for every handled error."""
    return {"error": {"code": code, "message": message}}, code


def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)

    CORS(app)
    db.init_app(app)

    from .routes.health import health_bp

    app.register_blueprint(health_bp)

    @app.errorhandler(400)
    def bad_request(error):
        return error_json(400, "Bad request")

    @app.errorhandler(404)
    def not_found(error):
        return error_json(404, "Not found")

    @app.errorhandler(500)
    def internal_server_error(error):
        return error_json(500, "Internal server error")

    return app
