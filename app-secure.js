const express = require('express');
const sqlite3 = require('sqlite3').verbose();

const app = express();
const db = new sqlite3.Database(':memory:');

db.serialize(() => {
    db.run("CREATE TABLE users (id INTEGER PRIMARY KEY, username TEXT, password TEXT, is_admin INTEGER)");
    db.run("INSERT INTO users (username, password, is_admin) VALUES ('admin', 'secret123', 1)");
    db.run("INSERT INTO users (username, password, is_admin) VALUES ('user1', 'qwerty', 0)");
    db.run("INSERT INTO users (username, password, is_admin) VALUES ('guest', '12345', 0)");
});

app.get('/search', (req, res) => {
    let username = req.query.username || '';

    // Простая валидация
    if (!/^[a-zA-Z0-9_-]{1,30}$/.test(username)) {
        return res.status(400).json({ error: "Недопустимые символы или слишком длинное имя" });
    }

    console.log("Безопасный поиск по:", username);

    const sql = "SELECT id, username, is_admin FROM users WHERE username = ?";
    db.all(sql, [username], (err, rows) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: "Ошибка базы данных" });
        }
        res.json(rows);
    });
});

app.listen(3000, () => {
    console.log("Защищённый сервер запущен → http://localhost:3000");
});