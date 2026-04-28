const express = require('express');
const router = express.Router();
// const CategoryController = require('../controllers/category_controller');

const CategoryController = require('../../controllers/category_controller');
const { validateCreate, validateUpdate } = require('../../middleware/validate');
const verifyToken = require('../../middleware/auth');
const role = require('../../middleware/role');
const upload = require('../../middleware/upload');


router.get('/',
    CategoryController.getAll);

router.post('/',
    validateCreate,
    verifyToken,
    role(['admin']),
    upload.single('image'),
    CategoryController.create);

router.get('/:id', CategoryController.getById);

router.put('/:id',
    validateUpdate,
    verifyToken,
    role(['admin']),
    upload.single('image'),
    CategoryController.update);


router.delete('/:id',
    verifyToken,
    role(['admin']),
    // upload.single('image'),
    CategoryController.delete);

module.exports = router;