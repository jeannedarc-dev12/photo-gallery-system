import { Link } from 'react-router-dom';

const PhotoCard = ({ photo, showActions = false, onEdit, onDelete, onShare, onDownload, onCopyLink }) => {
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <div className="photo-card">
      <div className="photo-card-image">
        <img
          src={`/uploads/${photo.filename}`}
          alt={photo.title}
          loading="lazy"
        />
        <div className="photo-card-overlay">
          <Link to={`/photo/${photo.id}`} className="photo-view-btn">
            View
          </Link>
        </div>
      </div>

      <div className="photo-card-content">
        <h3 className="photo-card-title">{photo.title}</h3>
        <div className="photo-card-meta">
          <span className="photo-category">{photo.category}</span>
          <span className="photo-date">{formatDate(photo.created_at)}</span>
        </div>

        {showActions && (
          <div className="photo-card-actions">
            <button onClick={() => onEdit(photo)} className="action-btn edit">
              Edit
            </button>
            <button onClick={() => onCopyLink(photo)} className="action-btn copy">
              Copy Link
            </button>
            <button onClick={() => onShare(photo)} className="action-btn share">
              Share
            </button>
            <button onClick={() => onDownload(photo)} className="action-btn download">
              Download
            </button>
            <button onClick={() => onDelete(photo)} className="action-btn delete">
              Delete
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default PhotoCard;
