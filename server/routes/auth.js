const express = require('express');
const router = express.Router();
const { login, verifyToken, logout } = require('../controllers/authController');
const auth = require('../middleware/auth');

router.post('/login', login);
router.get('/verify', auth, verifyToken);
router.post('/logout', logout);

module.exports = router;
