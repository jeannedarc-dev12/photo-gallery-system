const express = require('express');
const router = express.Router();
const photoController = require('../controllers/photoController');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');

// Public routes
router.get('/', photoController.getAllPhotos);
router.get('/categories', photoController.getCategories);
router.get('/share/:code', photoController.getSharedPhoto);
router.get('/:id', photoController.getPhotoById);

// Protected routes (admin only)
router.post('/upload', auth, upload.single('image'), photoController.uploadPhoto);
router.put('/:id', auth, photoController.updatePhoto);
router.delete('/:id', auth, photoController.deletePhoto);
router.get('/:id/download', auth, photoController.downloadPhoto);
router.post('/:id/share', auth, photoController.generateShareLink);

// Stats (admin only)
router.get('/admin/stats', auth, photoController.getStats);

module.exports = router;
