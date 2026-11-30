from flask import Flask, request, jsonify
from flask_cors import CORS
import requests, time, supabase, bcrypt, os
from dotenv import load_dotenv
from supabase import create_client, Client

load_dotenv()

url = os.environ["SUPABASE_URL"]
key = os.environ["SUPABASE_SERVICE_KEY"]

supabase: Client = create_client(url, key)

app = Flask(__name__)
CORS(app)

@app.route("/")
def _main():
    return jsonify(status="success",
                   status_code=200,
                   message="main route")

@app.route("/registrationWorker", methods=["POST"])
def reg_w():
    data = request.get_json()

    data = request.get_json(silent=True)
    if not data:
        return jsonify(error="Invalid JSON"), 400

    try:
        full_name = data["full_name"]
        phone = data["phone"]
        password = data["password"]
        city = data.get("city")
        specialty = data.get("specialty")

        hashed = bcrypt.hashpw(password.encode(), bcrypt.gensalt(rounds=12)).decode()
    except KeyError as e:
            print(str(e))
            return jsonify(error=f"Missing field: {e}"), 400

    row = {
        "full_name": full_name,
        "phone": phone,
        "password_hash": hashed,
        "city": city,
        "specialty": specialty,
    }

    try:
        response = supabase.table("workers").insert(row).execute()    
        print(response.data)
        return jsonify(message=response.data)
    except Exception as e:
        msg = str(e)
        if "23505" in msg or "duplicate" in msg.lower():
            return jsonify(error="Phone already registered"), 409
        return jsonify(error=msg), 400

if __name__ == "__main__":
    app.run(debug=True)