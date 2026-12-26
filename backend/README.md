# Hospital Queue Flask Backend

This is the beginner-friendly API foundation for the Hospital Queue project.

## Setup

1. Create and activate a virtual environment from the project root:

   ```bat
   python -m venv .venv
   .venv\Scripts\activate
   ```

2. Install the Python packages:

   ```bat
   pip install flask flask-cors flask-sqlalchemy pymysql python-dotenv
   ```

3. Start MySQL through XAMPP and create an empty database named `hospital_queue`.

4. Copy the example environment file:

   ```bat
   copy backend\.env.example backend\.env
   ```

   The default settings use XAMPP MySQL:

   ```text
   DB_USER=root
   DB_PASSWORD=
   DB_HOST=127.0.0.1
   DB_NAME=hospital_queue
   ```

5. Create and seed the database tables:

   ```bat
   python backend\seed.py
   ```

6. Start the API:

   ```bat
   python backend\app.py
   ```

## Test URLs

- Health check: http://127.0.0.1:5000/api/health
- Missing route example: http://127.0.0.1:5000/api/missing

A successful health response is:

```json
{"status":"ok"}
```

All handled errors use this shape:

```json
{"error":{"code":404,"message":"Not found"}}
```

## Demo Accounts

- Admin: `admin@demo.lk` / `Admin@1234`
- Assistant: `assistant@demo.lk` / `Demo@1234`
- Patient: `demo@patient.lk` / `Demo@1234`

The seed script is safe to run multiple times. It creates missing demo records and preserves existing users instead of duplicating them.
