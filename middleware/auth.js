require('dotenv').config();

const verifyAdmin = (req, res, next) => {
    const password = req.body.admin_password || req.query.admin_password;
    if (password !== process.env.ADMIN_PASSWORD) {
        return res.status(403).send('Invalid admin password. <a href="javascript:history.back()">Go back</a>');
    }
    next();
};

module.exports = { verifyAdmin };