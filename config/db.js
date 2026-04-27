const mysql = require('mysql2');

console.log("DB FILE LOADED");


const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '123456',
    database: 'login_db'
});

db.connect((err) => {
    if (err) {
        console.log(" DB CONNECTION ERROR:", err);
    } else {
        console.log(" MySQL Connected");
    }
});

module.exports = db;