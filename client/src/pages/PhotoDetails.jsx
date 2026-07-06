import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';

const PhotoDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [photo, setPhoto] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isZoomed, setIsZoomed] = useState(false);
  const [shareLink, setShareLink] = useState('');
  const [copyMessage, setCopyMessage] = useState('');
  const [shareModal, setShareModal] = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const fetchPhoto = async () => {
      setLoading(true);
      try {
        const response = await fetch(`/api/photos/${id}`);
        const data = await response.json();

        if (data.success) {
          setPhoto(data.photo);
        } else {
          setError('Photo not found');
        }
      } catch (err) {
        setError('Failed to load photo');
      } finally {
        setLoading(false);
      }
    };

    fetchPhoto();
  }, [id]);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const handleImageClick = () => {
    setIsZoomed(!isZoomed);
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopyMessage('Link copied to clipboard!');
      setTimeout(() => setCopyMessage(''), 2000);
    }).catch(() => {
      setCopyMessage('Failed to copy');
    });
  };

  const handleCopyLink = () => {
    const link = `${window.location.origin}/photo/${photo.id}`;
    copyToClipboard(link);
  };

  const handleShare = async () => {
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
      setCopyMessage('Failed to generate share link');
    }
  };

  const handleDownload = async () => {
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
      setCopyMessage('Failed to download photo');
    }
  };

  const handleDelete = () => {
    setDeleteModal(true);
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      const response = await fetch(`/api/photos/${photo.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        setCopyMessage('Photo deleted successfully');
        setTimeout(() => {
          navigate('/admin/manage');
        }, 1500);
      } else {
        setCopyMessage('Failed to delete photo');
      }
    } catch (error) {
      console.error('Error deleting photo:', error);
      setCopyMessage('Error deleting photo');
    } finally {
      setDeleting(false);
      setDeleteModal(false);
    }
  };

  if (loading) {
    return (
      <div className="photo-details-page">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  if (error || !photo) {
    return (
      <div className="photo-details-page">
        <div className="error-state">
          <h2>{error || 'Photo not found'}</h2>
          <Link to="/gallery" className="btn btn-primary">
            Back to Gallery
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="photo-details-page">
      <div className="container">
        {/* Breadcrumb */}
        <div className="breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <Link to="/gallery">Gallery</Link>
          <span>/</span>
          <span className="current">{photo.title}</span>
        </div>

        <div className="photo-details-content">
          {/* Image Section */}
          <div className="photo-image-section">
            <div
              className={`photo-image-container ${isZoomed ? 'zoomed' : ''}`}
              onClick={handleImageClick}
            >
              <img
                src={`/uploads/${photo.filename}`}
                alt={photo.title}
                className="photo-full-image"
              />
              <div className="zoom-hint">
                Click to {isZoomed ? 'minimize' : 'zoom'}
              </div>
            </div>
          </div>

          {/* Info Section */}
          <div className="photo-info-section">
            <h1 className="photo-title">{photo.title}</h1>

            <div className="photo-meta-grid">
              <div className="meta-item">
                <span className="meta-label">Category</span>
                <span className="meta-value category-badge">{photo.category}</span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Uploaded</span>
                <span className="meta-value">{formatDate(photo.created_at)}</span>
              </div>
              <div className="meta-item">
                <span className="meta-label">File Size</span>
                <span className="meta-value">{formatFileSize(photo.file_size)}</span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Views</span>
                <span className="meta-value">{photo.views + 1}</span>
              </div>
            </div>

            {photo.description && (
              <div className="photo-description">
                <h3>Description</h3>
                <p>{photo.description}</p>
              </div>
            )}

            {copyMessage && (
              <div className="alert alert-success">
                {copyMessage}
              </div>
            )}

            <div className="photo-actions-visitor">
              <button 
                className="btn btn-primary"
                onClick={handleDownload}
                title="Download photo"
              >
                ⬇️ Download
              </button>
              <button 
                className="btn btn-secondary"
                onClick={handleCopyLink}
                title="Copy link to clipboard"
              >
                🔗 Copy Link
              </button>
              <button 
                className="btn btn-secondary"
                onClick={handleShare}
                title="Generate share link"
              >
                📤 Share
              </button>
              {isAuthenticated && (
                <button 
                  className="btn btn-danger"
                  onClick={handleDelete}
                  title="Delete photo"
                >
                  🗑️ Delete
                </button>
              )}
              <Link to="/gallery" className="btn btn-outline">
                ← Back to Gallery
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Zoom Overlay */}
      {isZoomed && (
        <div className="zoom-overlay" onClick={handleImageClick}>
          <img
            src={`/uploads/${photo.filename}`}
            alt={photo.title}
            className="zoomed-image"
          />
        </div>
      )}

      {/* Share Modal */}
      {shareModal && (
        <div className="modal-overlay" onClick={() => setShareModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Share Photo</h2>
              <button 
                className="modal-close"
                onClick={() => setShareModal(false)}
              >
                ✕
              </button>
            </div>
            <div className="modal-body">
              <p>Share this photo using the link below:</p>
              <div className="share-link-container">
                <input
                  type="text"
                  value={shareLink}
                  readOnly
                  className="share-link-input"
                />
                <button
                  className="btn btn-primary"
                  onClick={() => {
                    copyToClipboard(shareLink);
                    setTimeout(() => setShareModal(false), 500);
                  }}
                >
                  Copy Share Link
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {deleteModal && (
        <div className="modal-overlay" onClick={() => setDeleteModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Delete Photo</h2>
              <button 
                className="modal-close"
                onClick={() => setDeleteModal(false)}
              >
                ✕
              </button>
            </div>
            <div className="modal-body">
              <p>Are you sure you want to delete this photo? This action cannot be undone.</p>
              <p style={{ marginTop: '1rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                <strong>Photo:</strong> {photo.title}
              </p>
            </div>
            <div className="modal-actions">
              <button
                className="btn btn-secondary"
                onClick={() => setDeleteModal(false)}
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                className="btn btn-danger"
                onClick={confirmDelete}
                disabled={deleting}
              >
                {deleting ? 'Deleting...' : 'Delete Photo'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PhotoDetails;
