const pool = require('../db/pool');

const getAllCategories = async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT c.*, COUNT(i.id) as item_count 
            FROM categories c
            LEFT JOIN items i ON c.id = i.category_id
            GROUP BY c.id
            ORDER BY c.name
        `);
        res.render('categories/index', { 
            categories: result.rows,
            title: 'Categories - Electronics Store'
        });
    } catch (error) {
        console.error(error);
        res.status(500).send('Error fetching categories');
    }
};

const getNewCategoryForm = (req, res) => {
    res.render('categories/new', { 
        title: 'New Category - Electronics Store'
    });
};

const createCategory = async (req, res) => {
    const { name, description } = req.body;
    try {
        await pool.query(
            'INSERT INTO categories (name, description) VALUES ($1, $2)',
            [name, description]
        );
        res.redirect('/categories');
    } catch (error) {
        console.error(error);
        res.status(500).send('Error creating category');
    }
};

const getCategoryById = async (req, res) => {
    const { id } = req.params;
    try {
        const category = await pool.query('SELECT * FROM categories WHERE id = $1', [id]);
        if (category.rows.length === 0) {
            return res.status(404).send('Category not found');
        }

        const items = await pool.query(
            'SELECT * FROM items WHERE category_id = $1 ORDER BY name',
            [id]
        );

        res.render('categories/show', {
            category: category.rows[0],
            items: items.rows,
            title: `${category.rows[0].name} - Electronics Store`
        });
    } catch (error) {
        console.error(error);
        res.status(500).send('Error fetching category');
    }
};

const getEditCategoryForm = async (req, res) => {
    const { id } = req.params;
    try {
        const result = await pool.query('SELECT * FROM categories WHERE id = $1', [id]);
        if (result.rows.length === 0) {
            return res.status(404).send('Category not found');
        }
        res.render('categories/edit', { 
            category: result.rows[0],
            title: 'Edit Category - Electronics Store'
        });
    } catch (error) {
        console.error(error);
        res.status(500).send('Error loading edit form');
    }
};

const updateCategory = async (req, res) => {
    const { id } = req.params;
    const { name, description } = req.body;
    try {
        await pool.query(
            'UPDATE categories SET name = $1, description = $2 WHERE id = $3',
            [name, description, id]
        );
        res.redirect(`/categories/${id}`);
    } catch (error) {
        console.error(error);
        res.status(500).send('Error updating category');
    }
};

const deleteCategory = async (req, res) => {
    const { id } = req.params;
    try {
        await pool.query('DELETE FROM categories WHERE id = $1', [id]);
        res.redirect('/categories');
    } catch (error) {
        console.error(error);
        res.status(500).send('Error deleting category');
    }
};

module.exports = {
    getAllCategories,
    getNewCategoryForm,
    createCategory,
    getCategoryById,
    getEditCategoryForm,
    updateCategory,
    deleteCategory
};