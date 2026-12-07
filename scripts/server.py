from flask import Flask, request, jsonify, render_template
from flask_cors import CORS
import requests, time, supabase, bcrypt, os
from dotenv import load_dotenv
from supabase import create_client, Client
import jwt
import datetime
from functools import wraps


load_dotenv()

url = os.environ["SUPABASE_URL"]
key = os.environ["SUPABASE_SERVICE_KEY"]

supabase: Client = create_client(url, key)

base_dir = os.path.dirname(os.path.abspath(__file__))
root_dir = os.path.dirname(base_dir)

app = Flask(__name__, template_folder=root_dir, static_folder=root_dir, static_url_path='')
CORS(app)

def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = None

        if "Authorization" in request.headers:
            auth_header = request.headers["Authorization"]
            try:
                token = auth_header.split(" ")[1] 
            except IndexError:
                return jsonify(error="Invalid token format"), 401

        if not token:
            return jsonify(error="Token is missing"), 401

        try:
            data = jwt.decode(token, os.environ["SUPABASE_SERVICE_KEY"], algorithms=["HS256"])
            current_user_id = data["user_id"]
        except jwt.ExpiredSignatureError:
            return jsonify(error="Token has expired"), 401
        except jwt.InvalidTokenError:
            return jsonify(error="Invalid token"), 401

        return f(current_user_id, *args, **kwargs)
    return decorated

@app.route("/")
def _main():
    return jsonify(message="connected! main route"), 200

@app.route('/board', methods=["GET"])
@token_required
def board_page(cuser_id):
    try:
        response = supabase.table("workers").select("*").eq("id", cuser_id).maybe_single().execute()
        
        if response.data:
            user_data = response.data[0] if isinstance(response.data, list) else response.data
            user_data.pop("password_hash", None) 
            
            return jsonify(message="Welcome", user=user_data), 200
        else:
            return jsonify(error="User not found"), 404
            
    except Exception as e:
        return jsonify(error=str(e)), 500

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
    
@app.route("/loginWorker", methods=["POST"])
def login_w():
    print("request")
    data = request.get_json()
    if not data:
        print("Invalid JSON")
        return jsonify(error="Invalid JSON"), 400

    password = None
    phone = None

    try:
        phone = data["phone"]
        password = data["password"]
    except Exception as e:
        print(str(e))
        return jsonify(error=str(e)), 400

    try:
        response = supabase.table("workers").select("id", "password_hash").eq("phone", phone).maybe_single().execute()

        if response.data:
            user_data = response.data[0] if isinstance(response.data, list) else response.data
            pass_hash = user_data["password_hash"]

            if (bcrypt.checkpw(password.encode(), pass_hash.encode())):
                payload = {
                    "user_id": user_data["id"],
                    "role": "worker",
                    "phone": phone,
                    "exp": datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(days=1)
                }
                token = jwt.encode(payload, os.environ["SUPABASE_SERVICE_KEY"], algorithm="HS256")

                return jsonify(message="Successfully login", token=token), 200
            else:
                return jsonify(error="Invalid password or phone"), 401
        else:
            print("User not found")
            return jsonify(error="Invalid password or phone"), 401

    except Exception as e:
        return jsonify(error=str(e)), 500

@app.route("/registrationEmployer", methods=["POST"])
def reg_emp():
    data = request.get_json(silent=True)
    if not data:
        return jsonify(error="Invalid JSON"), 400

    try:
        company_name = data["company_name"]
        phone = data["phone"]
        password = data["password"]
        city = data.get("city")
        
        hashed = bcrypt.hashpw(password.encode(), bcrypt.gensalt(rounds=12)).decode()
    except KeyError as e:
        return jsonify(error=f"Missing field: {e}"), 400

    row = {
        "company_name": company_name,
        "phone": phone,
        "password_hash": hashed,
        "city": city,
    }

    try:
        response = supabase.table("employers").insert(row).execute()
        safe = {k: v for k, v in response.data[0].items() if k != "password_hash"}
        return jsonify(message="created", employer=safe), 201
    except Exception as e:
        msg = str(e)
        if "23505" in msg or "duplicate" in msg.lower():
            return jsonify(error="Phone already registered"), 409
        return jsonify(error=msg), 400


@app.route("/loginEmployer", methods=["POST"])
def login_emp():
    data = request.get_json(silent=True)
    if not data:
        return jsonify(error="Invalid JSON"), 400

    phone = data.get("phone")
    password = data.get("password")

    try:
        response = supabase.table("employers").select("id, password_hash").eq("phone", phone).maybe_single().execute()

        if response.data:
            emp_data = response.data[0] if isinstance(response.data, list) else response.data
            pass_hash = emp_data["password_hash"]

            if bcrypt.checkpw(password.encode(), pass_hash.encode()):
                payload = {
                    "user_id": emp_data["id"],
                    "role": "employer",
                    "exp": datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(days=1)
                }
                token = jwt.encode(payload, os.environ["SUPABASE_SERVICE_KEY"], algorithm="HS256")
                return jsonify(message="Successfully login", token=token), 200
            else:
                return jsonify(error="Invalid password or phone"), 401
        else:
            return jsonify(error="Invalid password or phone"), 401

    except Exception as e:
        return jsonify(error=str(e)), 500
    

if __name__ == "__main__":
    app.run(debug=True)