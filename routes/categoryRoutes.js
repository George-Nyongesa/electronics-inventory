const express = require('express');
const router = express.Router();
const { verifyAdmin } = require('../middleware/auth');
const {
    getAllCategories,
    getNewCategoryForm,
    createCategory,
    getCategoryById,
    getEditCategoryForm,
    updateCategory,
    deleteCategory
} = require('../controllers/categoryController');

router.get('/', getAllCategories);
router.get('/new', getNewCategoryForm);
router.post('/', verifyAdmin, createCategory);
router.get('/:id', getCategoryById);
router.get('/:id/edit', getEditCategoryForm);
router.put('/:id', verifyAdmin, updateCategory);
router.delete('/:id', verifyAdmin, deleteCategory);

module.exports = router;