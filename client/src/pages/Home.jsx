import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import SearchBar from '../components/SearchBar';
import LoadingSpinner from '../components/LoadingSpinner';

const Home = () => {
  const [latestPhotos, setLatestPhotos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLatestPhotos = async () => {
      try {
        const response = await fetch('/api/photos?limit=6&sort=latest');
        const data = await response.json();
        if (data.success) {
          setLatestPhotos(data.photos);
        }
      } catch (error) {
        console.error('Error fetching photos:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchLatestPhotos();
  }, []);

  const handleSearch = (query) => {
    if (query.trim()) {
      window.location.href = `/gallery?search=${encodeURIComponent(query)}`;
    }
  };

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">Welcome to PhotoGallery</h1>
          <p className="hero-subtitle">
            Your beautiful moments deserve a beautiful home. Store, organize, and share your precious memories with our elegant photo gallery.
          </p>
          <div className="hero-search">
            <SearchBar onSearch={handleSearch} placeholder="Search for photos..." />
          </div>
          <div className="hero-buttons">
            <Link to="/gallery" className="btn btn-primary">
              Explore Gallery
            </Link>
            <a href="#latest" className="btn btn-secondary">
              Latest Photos
            </a>
          </div>
        </div>
        <div className="hero-decoration">
          <div className="decoration-circle circle-1"></div>
          <div className="decoration-circle circle-2"></div>
          <div className="decoration-circle circle-3"></div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="container">
          <h2 className="section-title">Why Choose Us</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">🖼️</div>
              <h3>High Quality Storage</h3>
              <p>Your photos are stored in their original quality without any compression or resizing.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🔒</div>
              <h3>Secure & Private</h3>
              <p>Your memories are safe with us. Protected by industry-standard security measures.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">⚡</div>
              <h3>Fast & Reliable</h3>
              <p>Lightning-fast loading times ensure you can browse your photos instantly.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📱</div>
              <h3>Responsive Design</h3>
              <p>Access your gallery from any device - desktop, tablet, or mobile.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Latest Photos Section */}
      <section id="latest" className="latest-section">
        <div className="container">
          <h2 className="section-title">Latest Photos</h2>
          {loading ? (
            <LoadingSpinner />
          ) : latestPhotos.length > 0 ? (
            <div className="photos-grid latest-grid">
              {latestPhotos.map((photo) => (
                <Link to={`/photo/${photo.id}`} key={photo.id} className="latest-photo-card">
                  <img
                    src={`/uploads/${photo.filename}`}
                    alt={photo.title}
                    loading="lazy"
                  />
                  <div className="latest-photo-info">
                    <h3>{photo.title}</h3>
                    <span>{photo.category}</span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="no-photos">
              <p>No photos yet. Check back soon!</p>
            </div>
          )}
          {latestPhotos.length > 0 && (
            <div className="section-cta">
              <Link to="/gallery" className="btn btn-primary">
                View All Photos
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-content">
            <h2>Ready to explore?</h2>
            <p>Discover thousands of beautiful photos in our gallery.</p>
            <Link to="/gallery" className="btn btn-light">
              Browse Gallery
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
