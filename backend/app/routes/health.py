from flask import Blueprint
from sqlalchemy import text

from app.models import db


health_bp = Blueprint("health", __name__, url_prefix="/api")


@health_bp.get("/health")
def health():
    # A simple query proves that Flask can both reach and use MySQL.
    try:
        db.session.execute(text("SELECT 1"))
        db.session.commit()
        return {"status": "ok"}, 200
    except Exception:
        # Do not leak database details in the response.
        return (
            {
                "error": {
                    "code": 500,
                    "message": "Database connection failed",
                }
            },
            500,
        )
