const db = require('../config/db');

class CategoryModel {

    static getAll(page = 1, limit = 10, search = '', callback) {
        const offset = (page - 1) * limit;

        let query = 'SELECT * FROM categories';
        let countQuery = 'SELECT COUNT(*) as total FROM categories';

        const params = [];
        const countParams = [];

        if (search) {
            query += ' WHERE name LIKE ? OR description LIKE ?';
            countQuery += ' WHERE name LIKE ? OR description LIKE ?';

            params.push(`%${search}%`, `%${search}%`);
            countParams.push(`%${search}%`, `%${search}%`);
        }

        query += ' ORDER BY id DESC LIMIT ? OFFSET ?';
        params.push(Number(limit), Number(offset));

        db.query(query, params, (err, rows) => {
            if (err) return callback(err);

            db.query(countQuery, countParams, (err2, countResult) => {
                if (err2) return callback(err2);

                callback(null, {
                    data: rows,
                    total: countResult[0].total,
                    page: Number(page),
                    limit: Number(limit)
                });
            });
        });
    }

    static getById(id, callback) {
        db.query('SELECT * FROM categories WHERE id = ?', [id], (err, rows) => {
            if (err) return callback(err);
            callback(null, rows[0] || null);
        });
    }

    static create(data, callback) {
        const { name, description, image } = data;

        db.query(
            'INSERT INTO categories (name, description, image) VALUES (?, ?, ?)', [name, description || null, image || null],
            (err, result) => {
                if (err) return callback(err);
                callback(null, { id: result.insertId, ...data });
            }
        );
    }

    static update(id, data, callback) {
        const { name, description, image } = data;

        let sql = 'UPDATE categories SET name=?, description=?';
        let params = [name, description];

        if (image) {
            sql += ', image=?';
            params.push(image);
        }

        sql += ' WHERE id=?';
        params.push(id);

        db.query(sql, params, (err) => {
            if (err) return callback(err);
            callback(null, { id, ...data });
        });
    }

    static delete(id, callback) {
        db.query('DELETE FROM categories WHERE id=?', [id], (err, result) => {
            if (err) return callback(err);
            callback(null, result.affectedRows > 0);
        });
    }
}

module.exports = CategoryModel;