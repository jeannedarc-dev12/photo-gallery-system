const pool = require('../config/database');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const uploadPhoto = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    const { title, description, category } = req.body;

    if (!title) {
      return res.status(400).json({
        success: false,
        message: 'Title is required'
      });
    }

    const photo = {
      title,
      description: description || '',
      filename: req.file.filename,
      original_name: req.file.originalname,
      file_path: req.file.path,
      file_size: req.file.size,
      mime_type: req.file.mimetype,
      category: category || 'General',
      admin_id: req.admin.id
    };

    const [result] = await pool.execute(
      `INSERT INTO photos (title, description, filename, original_name, file_path, file_size, mime_type, category, admin_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [photo.title, photo.description, photo.filename, photo.original_name,
       photo.file_path, photo.file_size, photo.mime_type, photo.category, photo.admin_id]
    );

    res.status(201).json({
      success: true,
      message: 'Photo uploaded successfully',
      photo: {
        id: result.insertId,
        ...photo
      }
    });
  } catch (error) {
    console.error('Upload error:', error);
    if (req.file) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({
      success: false,
      message: 'Server error during upload'
    });
  }
};

const getAllPhotos = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const offset = (page - 1) * limit;
    const category = req.query.category;
    const search = req.query.search;

    let query = 'SELECT SQL_CALC_FOUND_ROWS * FROM photos WHERE 1=1';
    const params = [];

    if (category && category !== 'All') {
      query += ' AND category = ?';
      params.push(category);
    }

    if (search) {
      query += ' AND (title LIKE ? OR description LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const [photos] = await pool.execute(query, params);
    const [[{ total }]] = await pool.execute('SELECT FOUND_ROWS() as total');

    res.json({
      success: true,
      photos,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit),
        limit
      }
    });
  } catch (error) {
    console.error('Get photos error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

const getPhotoById = async (req, res) => {
  try {
    const { id } = req.params;

    const [photos] = await pool.execute(
      'SELECT * FROM photos WHERE id = ?',
      [id]
    );

    if (photos.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Photo not found'
      });
    }

    await pool.execute(
      'UPDATE photos SET views = views + 1 WHERE id = ?',
      [id]
    );

    res.json({
      success: true,
      photo: photos[0]
    });
  } catch (error) {
    console.error('Get photo error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

const updatePhoto = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, category } = req.body;

    const [photos] = await pool.execute(
      'SELECT * FROM photos WHERE id = ?',
      [id]
    );

    if (photos.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Photo not found'
      });
    }

    await pool.execute(
      'UPDATE photos SET title = ?, description = ?, category = ? WHERE id = ?',
      [title, description, category, id]
    );

    const [updated] = await pool.execute(
      'SELECT * FROM photos WHERE id = ?',
      [id]
    );

    res.json({
      success: true,
      message: 'Photo updated successfully',
      photo: updated[0]
    });
  } catch (error) {
    console.error('Update error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

const deletePhoto = async (req, res) => {
  try {
    const { id } = req.params;

    const [photos] = await pool.execute(
      'SELECT * FROM photos WHERE id = ?',
      [id]
    );

    if (photos.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Photo not found'
      });
    }

    const photo = photos[0];

    if (fs.existsSync(photo.file_path)) {
      fs.unlinkSync(photo.file_path);
    }

    await pool.execute('DELETE FROM shares WHERE photo_id = ?', [id]);
    await pool.execute('DELETE FROM photos WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Photo deleted successfully'
    });
  } catch (error) {
    console.error('Delete error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

const downloadPhoto = async (req, res) => {
  try {
    const { id } = req.params;

    const [photos] = await pool.execute(
      'SELECT * FROM photos WHERE id = ?',
      [id]
    );

    if (photos.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Photo not found'
      });
    }

    const photo = photos[0];

    await pool.execute(
      'UPDATE photos SET downloads = downloads + 1 WHERE id = ?',
      [id]
    );

    res.download(photo.file_path, photo.original_name);
  } catch (error) {
    console.error('Download error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

const generateShareLink = async (req, res) => {
  try {
    const { id } = req.params;

    const [photos] = await pool.execute(
      'SELECT * FROM photos WHERE id = ?',
      [id]
    );

    if (photos.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Photo not found'
      });
    }

    const shareCode = uuidv4().substring(0, 10);

    await pool.execute(
      'INSERT INTO shares (share_code, photo_id) VALUES (?, ?)',
      [shareCode, id]
    );

    res.json({
      success: true,
      message: 'Share link generated',
      shareCode,
      shareUrl: `/share/${shareCode}`
    });
  } catch (error) {
    console.error('Share error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

const getSharedPhoto = async (req, res) => {
  try {
    const { code } = req.params;

    const [shares] = await pool.execute(
      `SELECT s.*, p.* FROM shares s
       JOIN photos p ON s.photo_id = p.id
       WHERE s.share_code = ? AND s.is_active = TRUE`,
      [code]
    );

    if (shares.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Share link not found or expired'
      });
    }

    res.json({
      success: true,
      photo: shares[0]
    });
  } catch (error) {
    console.error('Get shared photo error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

const getCategories = async (req, res) => {
  try {
    const [categories] = await pool.execute(
      'SELECT DISTINCT category FROM photos ORDER BY category'
    );

    res.json({
      success: true,
      categories: categories.map(c => c.category)
    });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

const getStats = async (req, res) => {
  try {
    const [[{ totalPhotos }]] = await pool.execute(
      'SELECT COUNT(*) as totalPhotos FROM photos'
    );

    const [[{ totalViews }]] = await pool.execute(
      'SELECT COALESCE(SUM(views), 0) as totalViews FROM photos'
    );

    const [[{ totalDownloads }]] = await pool.execute(
      'SELECT COALESCE(SUM(downloads), 0) as totalDownloads FROM photos'
    );

    const [[{ totalShares }]] = await pool.execute(
      'SELECT COUNT(*) as totalShares FROM shares'
    );

    res.json({
      success: true,
      stats: {
        totalPhotos,
        totalViews,
        totalDownloads,
        totalShares
      }
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

module.exports = {
  uploadPhoto,
  getAllPhotos,
  getPhotoById,
  updatePhoto,
  deletePhoto,
  downloadPhoto,
  generateShareLink,
  getSharedPhoto,
  getCategories,
  getStats
};
