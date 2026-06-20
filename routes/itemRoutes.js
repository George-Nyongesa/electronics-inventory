const express = require('express');
const router = express.Router();
const { verifyAdmin } = require('../middleware/auth');
const {
    getAllItems,
    getNewItemForm,
    createItem,
    getItemById,
    getEditItemForm,
    updateItem,
    deleteItem
} = require('../controllers/itemController');

router.get('/', getAllItems);
router.get('/new', getNewItemForm);
router.post('/', verifyAdmin, createItem);
router.get('/:id', getItemById);
router.get('/:id/edit', getEditItemForm);
router.put('/:id', verifyAdmin, updateItem);
router.delete('/:id', verifyAdmin, deleteItem);

module.exports = router;