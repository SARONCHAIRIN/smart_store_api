const db = require('../config/db');


//  GET ALL
exports.getProducts = (req, res) => {
    db.query("SELECT * FROM products", (err, results) => {
        if (err) return res.json({ status: "ERROR", message: err.message });

        res.json({ status: "SUCCESS", data: results });
        console.log("PRODUCTS:", results);
    });
};


//  GET BY ID
exports.getProductById = (req, res) => {
    const id = req.params.id;

    db.query(
        "SELECT * FROM products WHERE product_id = ?", [id],
        (err, results) => {
            if (err) {
                return res.status(500).json({
                    status: "ERROR",
                    message: err.message
                });
            }

            if (results.length === 0) {
                return res.status(404).json({
                    status: "ERROR",
                    message: "Product not found"
                });
            }

            res.json({
                status: "SUCCESS",
                data: results[0]
            });
        }
    );
};


//  CREATE
exports.createProduct = (req, res) => {

    const { name, price, stock } = req.body;

    const image = req.file ? req.file.filename : null;

    db.query(
        "INSERT INTO products (product_name, price, stock, image) VALUES (?, ?, ?, ?)", [name, price, stock, image],
        (err, result) => {
            if (err) return res.json({ status: "ERROR", message: err.message });

            res.json({
                status: "SUCCESS",
                message: "Product created",
                id: result.insertId
            });
        }
    );
};


// UPDATE
exports.updateProduct = (req, res) => {
    const { id } = req.params;
    const { name, price, stock } = req.body;

    const image = req.file ? req.file.filename : null;

    let sql = "UPDATE products SET product_name=?, price=?, stock=?";
    let params = [name, price, stock];

    if (image) {
        sql += ", image=?";
        params.push(image);
    }

    sql += " WHERE product_id=?";
    params.push(id);

    db.query(sql, params, (err) => {
        if (err) return res.json({ status: "ERROR", message: err.message });

        res.json({
            status: "SUCCESS",
            message: "Product updated"
        });
    });
};

// DELETE
exports.deleteProduct = (req, res) => {
    const { id } = req.params;

    db.query(
        "DELETE FROM products WHERE product_id=?", [id],
        (err, result) => {
            if (err) return res.json({ status: "ERROR", message: err.message });

            res.json({
                status: "SUCCESS",
                message: "Product deleted"
            });
        }
    );
};