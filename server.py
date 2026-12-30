import csv
import json
import os
import sqlite3
import time
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

DB_PATH = os.path.join(os.path.dirname(__file__), 'museum.db')
CSV_PATH = os.path.join(os.path.dirname(__file__), 'chat_logs.csv')

# Initialize SQLite Database
conn = sqlite3.connect(DB_PATH, check_same_thread=False)
conn.execute('''
  CREATE TABLE IF NOT EXISTS logins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    email TEXT,
    gender TEXT,
    style_idx INTEGER,
    login_time TEXT
  )
''')
conn.execute('''
  CREATE TABLE IF NOT EXISTS chats (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sender TEXT,
    message TEXT,
    sent_time TEXT
  )
''')
conn.commit()

if not os.path.exists(CSV_PATH):
  with open(CSV_PATH, 'w', newline='', encoding='utf-8') as f:
    csv.writer(f).writerow(['Timestamp', 'Sender', 'Message'])

ACTIVE_PLAYERS = {}  # { playerId: { name, gender, styleIdx, x, z, yaw, lastSeen } }


class MuseumHandler(SimpleHTTPRequestHandler):
  def __init__(self, *args, **kwargs):
    super().__init__(*args, directory=os.path.dirname(__file__), **kwargs)

  def _send_json(self, data, status=200):
    body = json.dumps(data).encode('utf-8')
    self.send_response(status)
    self.send_header('Content-Type', 'application/json')
    self.send_header('Content-Length', str(len(body)))
    self.end_headers()
    self.wfile.write(body)

  def do_GET(self):
    if self.path == '/api/players':
      now = time.time()
      alive = {k: v for k, v in ACTIVE_PLAYERS.items() if now - v['lastSeen'] < 10}
      ACTIVE_PLAYERS.clear()
      ACTIVE_PLAYERS.update(alive)
      self._send_json(list(ACTIVE_PLAYERS.values()))
    elif self.path == '/api/chat':
      rows = conn.execute('SELECT sender, message, sent_time FROM chats ORDER BY id DESC LIMIT 30').fetchall()
      self._send_json([{'sender': r[0], 'message': r[1], 'time': r[2]} for r in reversed(rows)])
    else:
      super().do_GET()

  def do_POST(self):
    length = int(self.headers.get('Content-Length', 0))
    data = json.loads(self.rfile.read(length) or b'{}')

    if self.path == '/api/login':
      now_str = time.strftime('%Y-%m-%d %H:%M:%S')
      cur = conn.execute(
        'INSERT INTO logins (name, email, gender, style_idx, login_time) VALUES (?, ?, ?, ?, ?)',
        (data.get('name', 'Visitor'), data.get('email', ''), data.get('gender', 'male'), data.get('styleIdx', 0), now_str)
      )
      conn.commit()
      self._send_json({'ok': True, 'id': cur.lastrowid})

    elif self.path == '/api/pos':
      pid = str(data.get('id', 'anon'))
      ACTIVE_PLAYERS[pid] = {
        'id': pid,
        'name': data.get('name', 'Visitor'),
        'gender': data.get('gender', 'male'),
        'styleIdx': data.get('styleIdx', 0),
        'x': data.get('x', 0),
        'z': data.get('z', 30),
        'yaw': data.get('yaw', 0),
        'lastSeen': time.time(),
      }
      self._send_json({'ok': True})

    elif self.path == '/api/chat':
      now_str = time.strftime('%Y-%m-%d %H:%M:%S')
      sender = data.get('sender', 'Visitor')
      msg = data.get('message', '').strip()
      if msg:
        conn.execute('INSERT INTO chats (sender, message, sent_time) VALUES (?, ?, ?)', (sender, msg, now_str))
        conn.commit()
        with open(CSV_PATH, 'a', newline='', encoding='utf-8') as f:
          csv.writer(f).writerow([now_str, sender, msg])
      self._send_json({'ok': True})
    else:
      self._send_json({'error': 'Not found'}, 404)


if __name__ == '__main__':
  port = int(os.environ.get('PORT', 8090))
  print(f'Aetheria 3D Museum Backend running on http://localhost:{port}')
  ThreadingHTTPServer(('0.0.0.0', port), MuseumHandler).serve_forever()
