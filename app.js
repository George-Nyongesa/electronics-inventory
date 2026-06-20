const express = require('express');
const path = require('path');
const methodOverride = require('method-override');
const expressLayouts = require('express-ejs-layouts');
require('dotenv').config();

const categoryRoutes = require('./routes/categoryRoutes');
const itemRoutes = require('./routes/itemRoutes');
const itemController = require('./controllers/itemController');

const app = express();
const PORT = process.env.PORT || 3000;

// View engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Use express-ejs-layouts
app.use(expressLayouts);
app.set('layout', 'layout');

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride('_method'));

// Serve static files from public directory
app.use(express.static(path.join(__dirname, 'public')));

// Make admin password and default title available to all views
app.use((req, res, next) => {
    res.locals.adminPassword = process.env.ADMIN_PASSWORD;
    res.locals.title = 'Electronics Store';
    next();
});

// Routes
app.use('/categories', categoryRoutes);
app.use('/items', itemRoutes);

// Home page - Using controller helper methods
app.get('/', async (req, res) => {
    try {
        // Get data using controller helper methods
        const categories = await itemController.getCategoriesWithCount();
        const recentItems = await itemController.getRecentItems(6);
        const stats = await itemController.getDashboardStats();
        
        res.render('index', { 
            title: 'Home - Electronics Store',
            categories: categories,
            recentItems: recentItems,
            stats: stats
        });
    } catch (error) {
        console.error('Error loading home page:', error);
        res.status(500).send('Error loading home page');
    }
});

// 404 handler
app.use((req, res) => {
    res.status(404).render('error', { 
        title: '404 - Page Not Found',
        message: 'The page you are looking for does not exist.'
    });
});

// Error handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).render('error', { 
        title: '500 - Server Error',
        message: 'Something went wrong! Please try again later.'
    });
});

app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});