import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from werkzeug.security import generate_password_hash

from app import create_app
from app.models import Hospital, User, db


# Demo hospitals and users are identified by name or email so the script
# can be run repeatedly without creating duplicate records.
DEMO_HOSPITALS = [
    {"name": "Demo Central Hospital", "district": "Colombo", "address": "Colombo 07", "latitude": 6.9271, "longitude": 79.8612},
    {"name": "Demo Greenview Clinic", "district": "Gampaha", "address": "Miriswatta", "latitude": 7.0739, "longitude": 79.9992},
    {"name": "Demo Sunrise Medical", "district": "Kandy", "address": "Peradeniya", "latitude": 7.2549, "longitude": 80.5986},
    {"name": "Demo Coastline Hospital", "district": "Galle", "address": "Galle Fort", "latitude": 6.0320, "longitude": 80.2170},
]


def seed():
    app = create_app()
    with app.app_context():
        db.create_all()

        hospitals = {}
        for values in DEMO_HOSPITALS:
            hospital = Hospital.query.filter_by(name=values["name"]).first()
            if hospital is None:
                hospital = Hospital(is_demo=True, **values)
                db.session.add(hospital)
                db.session.flush()
            else:
                hospital.is_demo = True
            hospitals[values["name"]] = hospital

        db.session.flush()

        demo_users = [
            {
                "name": "Demo Admin",
                "email": "admin@demo.lk",
                "password": "Admin@1234",
                "role": "admin",
                "hospital": None,
                "must_change_password": False,
            },
            {
                "name": "Demo Assistant",
                "email": "assistant@demo.lk",
                "password": "Demo@1234",
                "role": "assistant",
                "hospital": hospitals[DEMO_HOSPITALS[0]["name"]],
                "must_change_password": True,
            },
            {
                "name": "Demo Patient",
                "email": "demo@patient.lk",
                "password": "Demo@1234",
                "role": "patient",
                "hospital": None,
                "must_change_password": False,
            },
        ]

        for values in demo_users:
            user = User.query.filter_by(email=values["email"]).first()
            if user is None:
                user = User(
                    name=values["name"],
                    email=values["email"],
                    password_hash=generate_password_hash(values["password"]),
                    role=values["role"],
                    consent_accepted=True,
                    is_active=True,
                    must_change_password=values["must_change_password"],
                    hospital=values["hospital"],
                )
                db.session.add(user)
            else:
                # Preserve user changes on subsequent seed runs.
                user.name = values["name"]
                user.role = values["role"]
                user.is_active = True
                user.hospital = values["hospital"]

        db.session.commit()
        print("Database seeded successfully.")


if __name__ == "__main__":
    seed()
