from flask import Flask, render_template, request, jsonify
import sqlite3
from datetime import datetime

app = Flask(__name__)
DB_NAME = 'database.db'


def get_db_connection():
    conn = sqlite3.connect(DB_NAME)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_db_connection()

    conn.execute('''
        CREATE TABLE IF NOT EXISTS tasks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            text TEXT NOT NULL,
            priority TEXT NOT NULL,
            completed INTEGER DEFAULT 0,
            due_date TEXT,
            created_at TEXT
        )
    ''')

    conn.commit()
    conn.close()

@app.route('/')
def home():
    return render_template('index.html')


@app.route('/tasks', methods=['GET'])
def get_tasks():
    conn = get_db_connection()
    tasks = conn.execute('SELECT * FROM tasks ORDER BY id DESC').fetchall()
    conn.close()

    return jsonify([dict(task) for task in tasks])


@app.route('/tasks', methods=['POST'])
def add_task():
    data = request.json

    text = data.get('text')
    priority = data.get('priority')
    due_date = data.get('due_date')

    conn = get_db_connection()

    conn.execute(
        'INSERT INTO tasks (text, priority, due_date, created_at) VALUES (?, ?, ?, ?)',
        (text, priority, due_date, datetime.now().strftime('%Y-%m-%d %H:%M:%S'))
    )

    conn.commit()
    conn.close()

    return jsonify({'message': 'Task added'})


@app.route('/tasks/<int:task_id>', methods=['PUT'])
def update_task(task_id):
    data = request.json

    conn = get_db_connection()

    conn.execute(
        '''
        UPDATE tasks
        SET text = ?,
            priority = ?,
            completed = ?,
            due_date = ?
        WHERE id = ?
        ''',
        (
            data['text'],
            data['priority'],
            data['completed'],
            data['due_date'],
            task_id
        )
    )

    conn.commit()
    conn.close()

    return jsonify({'message': 'Task updated'})


@app.route('/tasks/<int:task_id>', methods=['DELETE'])
def delete_task(task_id):
    conn = get_db_connection()

    conn.execute('DELETE FROM tasks WHERE id = ?', (task_id,))

    conn.commit()
    conn.close()

    return jsonify({'message': 'Task deleted'})


@app.route('/clear-completed', methods=['DELETE'])
def clear_completed():
    conn = get_db_connection()

    conn.execute('DELETE FROM tasks WHERE completed = 1')

    conn.commit()
    conn.close()

    return jsonify({'message': 'Completed tasks removed'})


if __name__ == '__main__':
    init_db()
    app.run(host='0.0.0.0', port=5000, debug=True)