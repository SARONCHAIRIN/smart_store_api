const express = require('express');
const router = express.Router();

const {
    getProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct
} = require('../../controllers/productController');



const verifyToken = require('../../middleware/auth');
const upload = require('../../middleware/upload');
const role = require('../../middleware/role');

// PUBLIC (user + admin)

router.get('/', getProducts);

router.get('/:id', getProductById);




// ADMIN ONLY
router.post('/',
    verifyToken,
    role(['admin']),
    upload.single('image'),
    createProduct
);

router.put('/:id',
    verifyToken,
    role(['admin']),
    upload.single('image'),
    updateProduct);

router.delete('/:id',
    verifyToken,
    role(['admin']),
    upload.single('image'),
    deleteProduct);

module.exports = router;

