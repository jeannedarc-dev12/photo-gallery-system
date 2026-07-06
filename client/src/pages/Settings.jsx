import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const Settings = () => {
  const { admin } = useAuth();
  const [message, setMessage] = useState('');

  return (
    <div className="settings-page">
      <div className="page-header">
        <h1>Settings</h1>
        <p>Manage your account and application settings</p>
      </div>

      <div className="settings-grid">
        {/* Account Information */}
        <div className="settings-card">
          <h2 className="settings-card-title">Account Information</h2>
          <div className="settings-card-content">
            <div className="setting-item">
              <label>Username</label>
              <span className="setting-value">{admin?.username}</span>
            </div>
            <div className="setting-item">
              <label>Role</label>
              <span className="setting-value">
                <span className="role-badge admin">Administrator</span>
              </span>
            </div>
          </div>
        </div>

        {/* Quick Links */}
        <div className="settings-card">
          <h2 className="settings-card-title">Quick Links</h2>
          <div className="settings-card-content">
            <div className="quick-links">
              <a href="/gallery" className="quick-link-item">
                <span className="link-icon">🖼️</span>
                <span className="link-text">View Gallery</span>
              </a>
              <a href="/admin/upload" className="quick-link-item">
                <span className="link-icon">📤</span>
                <span className="link-text">Upload Photos</span>
              </a>
              <a href="/admin/manage" className="quick-link-item">
                <span className="link-icon">📋</span>
                <span className="link-text">Manage Photos</span>
              </a>
            </div>
          </div>
        </div>

        {/* Guidelines */}
        <div className="settings-card">
          <h2 className="settings-card-title">Upload Guidelines</h2>
          <div className="settings-card-content">
            <ul className="guidelines-list">
              <li>Supported formats: JPG, PNG, JPEG, WEBP</li>
              <li>Maximum file size: 20MB</li>
              <li>Images are stored in original quality</li>
              <li>No compression or resizing applied</li>
              <li>Original filenames are preserved during download</li>
            </ul>
          </div>
        </div>

        {/* Storage Info */}
        <div className="settings-card">
          <h2 className="settings-card-title">Storage Information</h2>
          <div className="settings-card-content">
            <p className="storage-note">
              All uploaded photos are stored securely on the server.
              Share links are unique and can be used to share individual photos with others.
            </p>
            <div className="storage-features">
              <div className="feature-item">
                <span className="feature-check">✓</span>
                <span>High-quality storage</span>
              </div>
              <div className="feature-item">
                <span className="feature-check">✓</span>
                <span>Secure file handling</span>
              </div>
              <div className="feature-item">
                <span className="feature-check">✓</span>
                <span>Share link generation</span>
              </div>
              <div className="feature-item">
                <span className="feature-check">✓</span>
                <span>Full admin control</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {message && (
        <div className="alert alert-success">{message}</div>
      )}
    </div>
  );
};

export default Settings;
