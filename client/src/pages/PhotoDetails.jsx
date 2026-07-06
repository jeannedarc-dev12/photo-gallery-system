import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner';

const PhotoDetails = () => {
  const { id } = useParams();
  const [photo, setPhoto] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isZoomed, setIsZoomed] = useState(false);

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

            <div className="photo-actions-visitor">
              <Link to="/gallery" className="btn btn-primary">
                Back to Gallery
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
    </div>
  );
};

export default PhotoDetails;
