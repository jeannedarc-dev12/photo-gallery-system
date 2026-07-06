const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-content">
          <div className="footer-brand">
            <span className="footer-logo">📷 PhotoGallery</span>
            <p className="footer-tagline">
              Your beautiful moments, stored forever
            </p>
          </div>

          <div className="footer-links">
            <div className="footer-section">
              <h4>Quick Links</h4>
              <a href="/">Home</a>
              <a href="/gallery">Gallery</a>
            </div>

            <div className="footer-section">
              <h4>Contact</h4>
              <p>support@photogallery.com</p>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; {currentYear} PhotoGallery. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
