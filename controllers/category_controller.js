const CategoryModel = require('../model/CategoryModel');

const CategoryController = {

    getAll(req, res) {
        CategoryModel.getAll(
            req.query.page,
            req.query.limit,
            req.query.search,
            (err, result) => {
                if (err) return res.status(500).json({ success: false, message: err.message });

                res.json({
                    success: true,
                    ...result,
                    totalPages: Math.ceil(result.total / result.limit)
                });
            }
        );
    },

    getById(req, res) {
        CategoryModel.getById(req.params.id, (err, data) => {
            if (err) return res.status(500).json({ success: false, message: err.message });

            if (!data) {
                return res.status(404).json({ success: false, message: "Not found" });
            }

            res.json({ success: true, data });
        });
    },

    create(req, res) {
        const image = req.file ? req.file.filename : null;

        CategoryModel.create({
                name: req.body.name,
                description: req.body.description,
                image
            },
            (err, result) => {
                if (err) return res.status(500).json({ success: false, message: err.message });

                res.status(201).json({
                    success: true,
                    data: result
                });
            }
        );
    },

    update(req, res) {
        const image = req.file ? req.file.filename : null;

        CategoryModel.update(
            req.params.id, {
                name: req.body.name,
                description: req.body.description,
                image
            },
            (err, result) => {
                if (err) return res.status(500).json({ success: false, message: err.message });

                res.json({
                    success: true,
                    data: result
                });
            }
        );
    },

    delete(req, res) {
        CategoryModel.delete(req.params.id, (err, result) => {
            if (err) return res.status(500).json({ success: false, message: err.message });

            res.json({
                success: true,
                deleted: result
            });
        });
    }
};

module.exports = CategoryController;