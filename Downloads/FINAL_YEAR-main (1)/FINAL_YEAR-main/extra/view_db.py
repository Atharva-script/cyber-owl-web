import sqlite3
import os

def view_db():
    try:
        # DB is in parent directory relative to this script
        current_dir = os.path.dirname(os.path.abspath(__file__))
        parent_dir = os.path.dirname(current_dir)
        db_path = os.path.join(parent_dir, 'users.db')
        
        if not os.path.exists(db_path):
             print(f"Database not found at {db_path}")
             return

        conn = sqlite3.connect(db_path)
        c = conn.cursor()
        c.execute("SELECT * FROM users")
        rows = c.fetchall()
        
        print(f"Total Users: {len(rows)}")
        for row in rows:
            print(row)
            
        conn.close()
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    view_db()
