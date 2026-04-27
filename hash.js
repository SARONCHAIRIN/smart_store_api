const bcrypt = require('bcrypt');

bcrypt.hash("admin123", 10)
    .then(hash => {
        console.log("HASHED PASSWORD:", hash);
    })
    .catch(err => {
        console.log("ERROR:", err);
    });