import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import SearchBar from '../components/SearchBar';
import LoadingSpinner from '../components/LoadingSpinner';

const Gallery = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [photos, setPhotos] = useState([]);
  const [categories, setCategories] = useState(['All']);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    pages: 1,
    total: 0
  });

  const search = searchParams.get('search') || '';
  const page = parseInt(searchParams.get('page')) || 1;

  useEffect(() => {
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

    fetchCategories();
  }, []);

  useEffect(() => {
    const fetchPhotos = async () => {
      setLoading(true);
      try {
        let url = `/api/photos?page=${page}&limit=12`;
        if (search) url += `&search=${encodeURIComponent(search)}`;
        if (selectedCategory !== 'All') url += `&category=${encodeURIComponent(selectedCategory)}`;

        const response = await fetch(url);
        const data = await response.json();

        if (data.success) {
          setPhotos(data.photos);
          setPagination(data.pagination);
        }
      } catch (error) {
        console.error('Error fetching photos:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPhotos();
  }, [page, search, selectedCategory]);

  const handleSearch = (query) => {
    setSearchParams({ search: query, page: 1 });
  };

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
    setSearchParams({ search, page: 1 });
  };

  const handlePageChange = (newPage) => {
    setSearchParams({ search, page: newPage });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="gallery-page">
      <div className="container">
        {/* Header */}
        <div className="gallery-header">
          <h1 className="page-title">Photo Gallery</h1>
          <p className="page-subtitle">Browse our collection of beautiful photographs</p>
        </div>

        {/* Search and Filters */}
        <div className="gallery-controls">
          <SearchBar onSearch={handleSearch} placeholder="Search by title or category..." />

          <div className="category-filters">
            {categories.map((category) => (
              <button
                key={category}
                className={`category-btn ${selectedCategory === category ? 'active' : ''}`}
                onClick={() => handleCategoryChange(category)}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {/* Photos Grid */}
        {loading ? (
          <LoadingSpinner />
        ) : photos.length > 0 ? (
          <>
            <div className="photos-grid">
              {photos.map((photo) => (
                <Link to={`/photo/${photo.id}`} key={photo.id} className="gallery-photo-card">
                  <div className="gallery-photo-image">
                    <img
                      src={`/uploads/${photo.filename}`}
                      alt={photo.title}
                      loading="lazy"
                    />
                  </div>
                  <div className="gallery-photo-info">
                    <h3>{photo.title}</h3>
                    <div className="gallery-photo-meta">
                      <span className="category-tag">{photo.category}</span>
                      <span className="date-tag">{formatDate(photo.created_at)}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="pagination">
                <button
                  className="pagination-btn"
                  disabled={pagination.page === 1}
                  onClick={() => handlePageChange(pagination.page - 1)}
                >
                  Previous
                </button>
                <div className="pagination-numbers">
                  {[...Array(pagination.pages)].map((_, i) => (
                    <button
                      key={i + 1}
                      className={`pagination-num ${pagination.page === i + 1 ? 'active' : ''}`}
                      onClick={() => handlePageChange(i + 1)}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
                <button
                  className="pagination-btn"
                  disabled={pagination.page === pagination.pages}
                  onClick={() => handlePageChange(pagination.page + 1)}
                >
                  Next
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="no-results">
            <div className="no-results-icon">📷</div>
            <h3>No photos found</h3>
            <p>Try adjusting your search or filter criteria</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Gallery;
