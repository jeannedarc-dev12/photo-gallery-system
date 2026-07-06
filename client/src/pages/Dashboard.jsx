import { useState, useEffect } from 'react';
import LoadingSpinner from '../components/LoadingSpinner';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalPhotos: 0,
    totalViews: 0,
    totalDownloads: 0,
    totalShares: 0
  });
  const [recentPhotos, setRecentPhotos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, photosRes] = await Promise.all([
          fetch('/api/photos/admin/stats'),
          fetch('/api/photos?limit=5')
        ]);

        const statsData = await statsRes.json();
        const photosData = await photosRes.json();

        if (statsData.success) {
          setStats(statsData.stats);
        }

        if (photosData.success) {
          setRecentPhotos(photosData.photos);
        }
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="dashboard-page">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <h1>Dashboard</h1>
        <p>Welcome back! Here's an overview of your gallery.</p>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon photos">📷</div>
          <div className="stat-info">
            <h3>{stats.totalPhotos}</h3>
            <p>Total Photos</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon views">👁️</div>
          <div className="stat-info">
            <h3>{stats.totalViews}</h3>
            <p>Total Views</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon downloads">⬇️</div>
          <div className="stat-info">
            <h3>{stats.totalDownloads}</h3>
            <p>Total Downloads</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon shares">🔗</div>
          <div className="stat-info">
            <h3>{stats.totalShares}</h3>
            <p>Total Shares</p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="quick-actions">
        <h2>Quick Actions</h2>
        <div className="actions-grid">
          <a href="/admin/upload" className="action-card">
            <span className="action-icon">📤</span>
            <span className="action-text">Upload Photos</span>
          </a>
          <a href="/admin/manage" className="action-card">
            <span className="action-icon">🖼️</span>
            <span className="action-text">Manage Photos</span>
          </a>
          <a href="/admin/settings" className="action-card">
            <span className="action-icon">⚙️</span>
            <span className="action-text">Settings</span>
          </a>
          <a href="/gallery" className="action-card">
            <span className="action-icon">👁️</span>
            <span className="action-text">View Gallery</span>
          </a>
        </div>
      </div>

      {/* Recent Photos */}
      <div className="recent-photos">
        <h2>Recent Photos</h2>
        {recentPhotos.length > 0 ? (
          <div className="recent-photos-table">
            <table>
              <thead>
                <tr>
                  <th>Photo</th>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Views</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {recentPhotos.map((photo) => (
                  <tr key={photo.id}>
                    <td>
                      <img
                        src={`/uploads/${photo.filename}`}
                        alt={photo.title}
                        className="table-thumbnail"
                      />
                    </td>
                    <td>{photo.title}</td>
                    <td><span className="category-badge">{photo.category}</span></td>
                    <td>{photo.views}</td>
                    <td>{formatDate(photo.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="no-photos-message">
            <p>No photos uploaded yet.</p>
            <a href="/admin/upload" className="btn btn-primary">
              Upload Your First Photo
            </a>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
