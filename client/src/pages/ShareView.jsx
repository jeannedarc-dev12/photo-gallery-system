import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner';

const ShareView = () => {
  const { code } = useParams();
  const [photo, setPhoto] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSharedPhoto = async () => {
      try {
        const response = await fetch(`/api/photos/share/${code}`);
        const data = await response.json();

        if (data.success) {
          setPhoto(data.photo);
        } else {
          setError('This share link is invalid or has expired');
        }
      } catch (err) {
        setError('Failed to load shared photo');
      } finally {
        setLoading(false);
      }
    };

    fetchSharedPhoto();
  }, [code]);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="share-page">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  if (error || !photo) {
    return (
      <div className="share-page">
        <div className="share-error">
          <div className="error-icon">📷</div>
          <h2>Share Link Not Found</h2>
          <p>{error || 'This share link is invalid or has expired'}</p>
          <a href="/" className="btn btn-primary">
            Go to Home
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="share-page">
      <div className="share-container">
        <div className="share-badge">
          <span>Shared Photo</span>
        </div>

        <div className="share-image-container">
          <img
            src={`/uploads/${photo.filename}`}
            alt={photo.title}
            className="share-image"
          />
        </div>

        <div className="share-info">
          <h1 className="share-title">{photo.title}</h1>

          {photo.description && (
            <p className="share-description">{photo.description}</p>
          )}

          <div className="share-meta">
            <div className="meta-item">
              <span className="meta-label">Category</span>
              <span className="meta-value">{photo.category}</span>
            </div>
            <div className="meta-item">
              <span className="meta-label">Shared on</span>
              <span className="meta-value">{formatDate(photo.created_at)}</span>
            </div>
          </div>
        </div>

        <div className="share-actions">
          <a href="/" className="btn btn-primary">
            Visit Gallery
          </a>
        </div>
      </div>
    </div>
  );
};

export default ShareView;
