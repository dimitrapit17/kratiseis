import os
import re
import sqlite3
import uuid
from datetime import datetime
from flask import Flask, abort, jsonify, request, send_from_directory

app = Flask(__name__)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, "library.db")
ALLOWED_STATIC_FILES = {"index.html", "kratisi.html", "style.css", "app.js"}

ROOMS = [
    {
        "id": "room-a1",
        "name": "Αίθουσα Α1 - Ομαδικής Μελέτης",
        "floor": "1ος Όροφος",
        "capacity": 6,
        "equipment": 'Πίνακας, Οθόνη 55", Πρίζες',
        "alt": "Σχηματική κάτοψη της αίθουσας Α1 με ένα μεγάλο τραπέζι έξι θέσεων και οθόνη",
    },
    {
        "id": "room-b2",
        "name": "Αίθουσα Β2 - Ήσυχο Αναγνωστήριο",
        "floor": "2ος Όροφος",
        "capacity": 4,
        "equipment": "Ατομικά φωτιστικά, Πρίζες",
        "alt": "Σχηματική κάτοψη της αίθουσας Β2 με τέσσερις θέσεις εργασίας",
    },
    {
        "id": "room-c3",
        "name": "Αίθουσα Γ3 - Πολυμέσων",
        "floor": "2ος Όροφος",
        "capacity": 8,
        "equipment": "Προτζέκτορας, Υπολογιστής, Πίνακας",
        "alt": "Σχηματική κάτοψη της αίθουσας Γ3 οκτώ θέσεων με προτζέκτορα",
    },
    {
        "id": "room-d4",
        "name": "Αίθουσα Δ4 - Ατομικός Θάλαμος",
        "floor": "Ισόγειο",
        "capacity": 2,
        "equipment": "Ηχομόνωση, Πρίζες",
        "alt": "Σχηματική κάτοψη του θαλάμου Δ4 δύο θέσεων",
    },
]

ROOMS_BY_ID = {room["id"]: room for room in ROOMS}
EMAIL_REGEX = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    with get_db() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS bookings (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                code TEXT NOT NULL UNIQUE,
                room_id TEXT NOT NULL,
                booking_date TEXT NOT NULL,
                booking_time TEXT NOT NULL,
                name TEXT NOT NULL,
                email TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
            """
        )
        conn.commit()


def is_valid_date(date_str):
    if not isinstance(date_str, str):
        return False
    try:
        datetime.strptime(date_str, "%Y-%m-%d")
        return True
    except ValueError:
        return False


def is_valid_time(time_str):
    if not isinstance(time_str, str):
        return False
    try:
        datetime.strptime(time_str, "%H:%M")
        return True
    except ValueError:
        return False


@app.route("/")
def serve_index():
    return send_from_directory(BASE_DIR, "index.html")


@app.route("/<path:filename>")
def serve_static(filename):
    if filename not in ALLOWED_STATIC_FILES:
        abort(404)
    return send_from_directory(BASE_DIR, filename)


@app.get("/api/rooms")
def get_rooms():
    date_param = request.args.get("date", "").strip()
    time_param = request.args.get("time", "").strip()

    if not is_valid_date(date_param) or not is_valid_time(time_param):
        return (
            jsonify(
                {
                    "error": "Παρακαλώ δώστε έγκυρες παραμέτρους date (YYYY-MM-DD) και time (HH:MM)."
                }
            ),
            400,
        )

    with get_db() as conn:
        rows = conn.execute(
            """
            SELECT room_id
            FROM bookings
            WHERE booking_date = ? AND booking_time = ?
            """,
            (date_param, time_param),
        ).fetchall()

    booked_room_ids = {row["room_id"] for row in rows}

    result = []
    for room in ROOMS:
        room_info = dict(room)
        room_info["free"] = room["id"] not in booked_room_ids
        result.append(room_info)

    return jsonify(result), 200


@app.get("/api/bookings")
def get_bookings():
    with get_db() as conn:
        rows = conn.execute(
            """
            SELECT code, room_id, booking_date, booking_time, name, created_at
            FROM bookings
            ORDER BY booking_date ASC, booking_time ASC, id ASC
            """
        ).fetchall()

    bookings = []
    for row in rows:
        room_obj = ROOMS_BY_ID.get(row["room_id"])
        bookings.append(
            {
                "code": row["code"],
                "room": row["room_id"],
                "roomName": room_obj["name"] if room_obj else row["room_id"],
                "date": row["booking_date"],
                "time": row["booking_time"],
                "name": row["name"],
                "createdAt": row["created_at"],
            }
        )

    return jsonify(bookings), 200


@app.post("/api/bookings")
def create_booking():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "Το σώμα του αιτήματος πρέπει να είναι έγκυρο JSON."}), 400

    room_id = str(data.get("room", "")).strip()
    booking_date = str(data.get("date", "")).strip()
    booking_time = str(data.get("time", "")).strip()
    name = str(data.get("name", "")).strip()
    email = str(data.get("email", "")).strip()

    if room_id not in ROOMS_BY_ID:
        return jsonify({"error": "Η επιλεγμένη αίθουσα δεν υπάρχει."}), 400

    if not is_valid_date(booking_date):
        return jsonify({"error": "Η ημερομηνία δεν είναι έγκυρη (απαιτείται μορφή YYYY-MM-DD)."}), 400

    if not is_valid_time(booking_time):
        return jsonify({"error": "Η ώρα δεν είναι έγκυρη (απαιτείται μορφή HH:MM)."}), 400

    if not name:
        return jsonify({"error": "Το ονοματεπώνυμο δεν μπορεί να είναι κενό."}), 400

    if not EMAIL_REGEX.match(email):
        return jsonify({"error": "Η διεύθυνση email δεν είναι έγκυρη."}), 400

    with get_db() as conn:
        existing = conn.execute(
            """
            SELECT id
            FROM bookings
            WHERE room_id = ? AND booking_date = ? AND booking_time = ?
            """,
            (room_id, booking_date, booking_time),
        ).fetchone()

        if existing:
            return (
                jsonify(
                    {
                        "error": "Η αίθουσα είναι ήδη κρατημένη για τη συγκεκριμένη ημερομηνία και ώρα."
                    }
                ),
                409,
            )

        booking_code = f"BK-{uuid.uuid4().hex[:8].upper()}"
        created_at = datetime.utcnow().isoformat(timespec="seconds") + "Z"

        conn.execute(
            """
            INSERT INTO bookings (code, room_id, booking_date, booking_time, name, email, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (booking_code, room_id, booking_date, booking_time, name, email, created_at),
        )
        conn.commit()

    return (
        jsonify(
            {
                "message": "Η κράτηση καταχωρίστηκε επιτυχώς.",
                "code": booking_code,
            }
        ),
        201,
    )


if __name__ == "__main__":
    init_db()
    app.run(host="0.0.0.0", port=8000)
