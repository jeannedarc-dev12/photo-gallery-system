import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '../components/Modal';
import LoadingSpinner from '../components/LoadingSpinner';

const ManagePhotos = () => {
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [categories, setCategories] = useState(['All']);
  const [editModal, setEditModal] = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);
  const [shareModal, setShareModal] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [shareLink, setShareLink] = useState('');
  const [copySuccess, setCopySuccess] = useState('');
  const [editForm, setEditForm] = useState({
    title: '',
    description: '',
    category: ''
  });
  const navigate = useNavigate();

  useEffect(() => {
    fetchPhotos();
    fetchCategories();
  }, []);

  const fetchPhotos = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/photos?limit=100');
      const data = await response.json();
      if (data.success) {
        setPhotos(data.photos);
      }
    } catch (error) {
      console.error('Error fetching photos:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/photos/categories');
      const data = await response.json();
      if (data.success) {
        setCategories(['All', ...data.categories]);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const filteredPhotos = photos.filter((photo) => {
    const matchesSearch = photo.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      photo.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || photo.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const handleEdit = (photo) => {
    setSelectedPhoto(photo);
    setEditForm({
      title: photo.title,
      description: photo.description || '',
      category: photo.category
    });
    setEditModal(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`/api/photos/${selectedPhoto.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(editForm)
      });

      const data = await response.json();

      if (data.success) {
        setPhotos(photos.map(p => p.id === selectedPhoto.id ? data.photo : p));
        setEditModal(false);
        fetchCategories();
      }
    } catch (error) {
      console.error('Error updating photo:', error);
    }
  };

  const handleDelete = (photo) => {
    setSelectedPhoto(photo);
    setDeleteModal(true);
  };

  const confirmDelete = async () => {
    try {
      const response = await fetch(`/api/photos/${selectedPhoto.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        setPhotos(photos.filter(p => p.id !== selectedPhoto.id));
        setDeleteModal(false);
      }
    } catch (error) {
      console.error('Error deleting photo:', error);
    }
  };

  const handleShare = async (photo) => {
    setSelectedPhoto(photo);
    try {
      const response = await fetch(`/api/photos/${photo.id}/share`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      const data = await response.json();

      if (data.success) {
        setShareLink(`${window.location.origin}/share/${data.shareCode}`);
        setShareModal(true);
      }
    } catch (error) {
      console.error('Error generating share link:', error);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopySuccess('Link copied successfully!');
      setTimeout(() => setCopySuccess(''), 2000);
    }).catch(() => {
      setCopySuccess('Failed to copy');
    });
  };

  const handleCopyLink = (photo) => {
    const link = `${window.location.origin}/photo/${photo.id}`;
    copyToClipboard(link);
  };

  const handleDownload = async (photo) => {
    try {
      const response = await fetch(`/api/photos/${photo.id}/download`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = photo.original_name;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();
    } catch (error) {
      console.error('Error downloading photo:', error);
    }
  };

  if (loading) {
    return (
      <div className="manage-page">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="manage-page">
      <div className="page-header">
        <h1>Manage Photos</h1>
        <p>View, edit, and delete your uploaded photos</p>
      </div>

      {/* Controls */}
      <div className="manage-controls">
        <div className="search-wrapper">
          <input
            type="text"
            placeholder="Search photos..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>

        <div className="filter-wrapper">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="filter-select"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <button
          className="btn btn-primary"
          onClick={() => navigate('/admin/upload')}
        >
          Upload New
        </button>
      </div>

      {/* Stats */}
      <div className="manage-stats">
        <span className="stat-item">
          Total: <strong>{photos.length}</strong> photos
        </span>
        <span className="stat-item">
          Showing: <strong>{filteredPhotos.length}</strong> photos
        </span>
      </div>

      {/* Photos Table */}
      {filteredPhotos.length > 0 ? (
        <div className="photos-table-container">
          <table className="photos-table">
            <thead>
              <tr>
                <th>Image</th>
                <th>Title</th>
                <th>Category</th>
                <th>Views</th>
                <th>Downloads</th>
                <th>Uploaded</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredPhotos.map((photo) => (
                <tr key={photo.id}>
                  <td>
                    <img
                      src={`/uploads/${photo.filename}`}
                      alt={photo.title}
                      className="table-thumbnail"
                    />
                  </td>
                  <td className="photo-title-cell">{photo.title}</td>
                  <td>
                    <span className="category-badge">{photo.category}</span>
                  </td>
                  <td>{photo.views}</td>
                  <td>{photo.downloads}</td>
                  <td>{formatDate(photo.created_at)}</td>
                  <td>
                    <div className="table-actions">
                      <button
                        className="action-btn small edit"
                        onClick={() => handleEdit(photo)}
                        title="Edit"
                      >
                        Edit
                      </button>
                      <button
                        className="action-btn small copy"
                        onClick={() => handleCopyLink(photo)}
                        title="Copy Link"
                      >
                        Copy Link
                      </button>
                      <button
                        className="action-btn small share"
                        onClick={() => handleShare(photo)}
                        title="Share"
                      >
                        Share
                      </button>
                      <button
                        className="action-btn small download"
                        onClick={() => handleDownload(photo)}
                        title="Download"
                      >
                        Download
                      </button>
                      <button
                        className="action-btn small delete"
                        onClick={() => handleDelete(photo)}
                        title="Delete"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="no-results">
          <div className="no-results-icon">📷</div>
          <h3>No photos found</h3>
          <p>Upload your first photo to get started</p>
          <button className="btn btn-primary" onClick={() => navigate('/admin/upload')}>
            Upload Photo
          </button>
        </div>
      )}

      {/* Edit Modal */}
      <Modal
        isOpen={editModal}
        onClose={() => setEditModal(false)}
        title="Edit Photo"
      >
        <form onSubmit={handleEditSubmit} className="edit-form">
          <div className="form-group">
            <label>Title</label>
            <input
              type="text"
              value={editForm.title}
              onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label>Category</label>
            <select
              value={editForm.category}
              onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
            >
              {categories.filter(c => c !== 'All').map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea
              value={editForm.description}
              onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
              rows="3"
            />
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={() => setEditModal(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Save Changes
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModal}
        onClose={() => setDeleteModal(false)}
        title="Delete Photo"
      >
        <div className="delete-confirmation">
          <p>Are you sure you want to delete this photo?</p>
          <p className="warning">This action cannot be undone.</p>
          {selectedPhoto && (
            <div className="delete-preview">
              <img
                src={`/uploads/${selectedPhoto.filename}`}
                alt={selectedPhoto.title}
              />
              <p>{selectedPhoto.title}</p>
            </div>
          )}
          <div className="modal-actions">
            <button className="btn btn-secondary" onClick={() => setDeleteModal(false)}>
              Cancel
            </button>
            <button className="btn btn-danger" onClick={confirmDelete}>
              Delete
            </button>
          </div>
        </div>
      </Modal>

      {/* Share Modal */}
      <Modal
        isOpen={shareModal}
        onClose={() => {
          setShareModal(false);
          setCopySuccess('');
        }}
        title="Share Photo"
      >
        <div className="share-container">
          <p>Share link generated:</p>
          <div className="share-link-box">
            <input
              type="text"
              value={shareLink}
              readOnly
              className="share-link-input"
            />
            <button
              className="btn btn-primary"
              onClick={() => copyToClipboard(shareLink)}
            >
              Copy
            </button>
          </div>
          {copySuccess && <p className="copy-success">{copySuccess}</p>}
        </div>
      </Modal>
    </div>
  );
};

export default ManagePhotos;
