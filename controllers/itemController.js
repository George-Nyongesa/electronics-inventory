const pool = require('../db/pool');

const getAllItems = async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT i.*, c.name as category_name 
            FROM items i
            LEFT JOIN categories c ON i.category_id = c.id
            ORDER BY i.created_at DESC
        `);
        res.render('items/index', { 
            items: result.rows,
            title: 'All Items - Electronics Store'
        });
    } catch (error) {
        console.error(error);
        res.status(500).send('Error fetching items');
    }
};

const getNewItemForm = async (req, res) => {
    try {
        const categories = await pool.query('SELECT * FROM categories ORDER BY name');
        res.render('items/new', { 
            categories: categories.rows,
            title: 'New Item - Electronics Store'
        });
    } catch (error) {
        console.error(error);
        res.status(500).send('Error loading form');
    }
};

const createItem = async (req, res) => {
    const { name, description, price, quantity, category_id } = req.body;
    try {
        // created_at will be automatically set by PostgreSQL
        await pool.query(
            'INSERT INTO items (name, description, price, quantity, category_id) VALUES ($1, $2, $3, $4, $5)',
            [name, description, parseFloat(price), parseInt(quantity), category_id || null]
        );
        res.redirect('/items');
    } catch (error) {
        console.error(error);
        res.status(500).send('Error creating item');
    }
};

const getItemById = async (req, res) => {
    const { id } = req.params;
    try {
        const result = await pool.query(`
            SELECT i.*, c.name as category_name 
            FROM items i
            LEFT JOIN categories c ON i.category_id = c.id
            WHERE i.id = $1
        `, [id]);
        
        if (result.rows.length === 0) {
            return res.status(404).send('Item not found');
        }
        res.render('items/show', { 
            item: result.rows[0],
            title: `${result.rows[0].name} - Electronics Store`
        });
    } catch (error) {
        console.error(error);
        res.status(500).send('Error fetching item');
    }
};

const getEditItemForm = async (req, res) => {
    const { id } = req.params;
    try {
        const item = await pool.query('SELECT * FROM items WHERE id = $1', [id]);
        if (item.rows.length === 0) {
            return res.status(404).send('Item not found');
        }
        
        const categories = await pool.query('SELECT * FROM categories ORDER BY name');
        res.render('items/edit', { 
            item: item.rows[0],
            categories: categories.rows,
            title: 'Edit Item - Electronics Store'
        });
    } catch (error) {
        console.error(error);
        res.status(500).send('Error loading form');
    }
};

const updateItem = async (req, res) => {
    const { id } = req.params;
    const { name, description, price, quantity, category_id } = req.body;
    try {
        await pool.query(
            'UPDATE items SET name = $1, description = $2, price = $3, quantity = $4, category_id = $5 WHERE id = $6',
            [name, description, parseFloat(price), parseInt(quantity), category_id || null, id]
        );
        res.redirect(`/items/${id}`);
    } catch (error) {
        console.error(error);
        res.status(500).send('Error updating item');
    }
};

const deleteItem = async (req, res) => {
    const { id } = req.params;
    try {
        await pool.query('DELETE FROM items WHERE id = $1', [id]);
        res.redirect('/items');
    } catch (error) {
        console.error(error);
        res.status(500).send('Error deleting item');
    }
};

// Get recent items for homepage
const getRecentItems = async (limit = 6) => {
    try {
        const result = await pool.query(`
            SELECT i.*, c.name as category_name 
            FROM items i
            LEFT JOIN categories c ON i.category_id = c.id
            ORDER BY i.created_at DESC 
            LIMIT $1
        `, [limit]);
        return result.rows;
    } catch (error) {
        console.error('Error fetching recent items:', error);
        throw error;
    }
};

// Get dashboard stats
const getDashboardStats = async () => {
    try {
        const result = await pool.query(`
            SELECT 
                COUNT(*) as total_items,
                SUM(quantity) as total_stock,
                ROUND(AVG(price)::numeric, 2) as avg_price
            FROM items
        `);
        return result.rows[0];
    } catch (error) {
        console.error('Error fetching stats:', error);
        throw error;
    }
};

// Get categories with item count
const getCategoriesWithCount = async () => {
    try {
        const result = await pool.query(`
            SELECT c.*, COUNT(i.id) as item_count 
            FROM categories c
            LEFT JOIN items i ON c.id = i.category_id
            GROUP BY c.id
            ORDER BY c.name
        `);
        return result.rows;
    } catch (error) {
        console.error('Error fetching categories with count:', error);
        throw error;
    }
};

module.exports = {
    getAllItems,
    getNewItemForm,
    createItem,
    getItemById,
    getEditItemForm,
    updateItem,
    deleteItem,
    getRecentItems,
    getDashboardStats,
    getCategoriesWithCount
};