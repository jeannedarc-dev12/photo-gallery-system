import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Upload = () => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'General',
    image: null
  });
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const navigate = useNavigate();

  const categories = ['General', 'Nature', 'Architecture', 'People', 'Animals', 'Travel', 'Food', 'Art', 'Other'];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    handleFile(file);
  };

  const handleFile = (file) => {
    if (!file) return;

    const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setError('Invalid file type. Only JPG, PNG, JPEG, and WEBP are allowed.');
      return;
    }

    if (file.size > 20 * 1024 * 1024) {
      setError('File size exceeds 20MB limit.');
      return;
    }

    setError('');
    setFormData(prev => ({ ...prev, image: file }));

    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.title) {
      setError('Title is required');
      return;
    }

    if (!formData.image) {
      setError('Please select an image');
      return;
    }

    setLoading(true);

    try {
      const data = new FormData();
      data.append('title', formData.title);
      data.append('description', formData.description);
      data.append('category', formData.category);
      data.append('image', formData.image);

      const response = await fetch('/api/photos/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: data
      });

      const result = await response.json();

      if (result.success) {
        setSuccess('Photo uploaded successfully!');
        setFormData({
          title: '',
          description: '',
          category: 'General',
          image: null
        });
        setPreview(null);

        setTimeout(() => {
          navigate('/admin/manage');
        }, 1500);
      } else {
        setError(result.message || 'Upload failed');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const clearImage = () => {
    setFormData(prev => ({ ...prev, image: null }));
    setPreview(null);
  };

  return (
    <div className="upload-page">
      <div className="page-header">
        <h1>Upload Photo</h1>
        <p>Add a new photo to your gallery</p>
      </div>

      <form className="upload-form" onSubmit={handleSubmit}>
        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        {/* File Upload Area */}
        <div
          className={`upload-dropzone ${dragActive ? 'active' : ''} ${preview ? 'has-preview' : ''}`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          {preview ? (
            <div className="preview-container">
              <img src={preview} alt="Preview" className="image-preview" />
              <button type="button" className="remove-image" onClick={clearImage}>
                ✕
              </button>
            </div>
          ) : (
            <>
              <div className="upload-icon">📤</div>
              <p className="upload-text">
                Drag and drop an image here, or click to select
              </p>
              <p className="upload-hint">
                Supported formats: JPG, PNG, JPEG, WEBP (max 20MB)
              </p>
              <input
                type="file"
                id="file-input"
                className="file-input"
                accept="image/jpeg,image/png,image/jpg,image/webp"
                onChange={handleFileChange}
              />
              <label htmlFor="file-input" className="btn btn-secondary">
                Choose File
              </label>
            </>
          )}
        </div>

        {/* Form Fields */}
        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="title">Title *</label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              placeholder="Enter photo title"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="category">Category</label>
            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleInputChange}
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            placeholder="Enter photo description (optional)"
            rows="4"
          />
        </div>

        <div className="form-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate('/admin/manage')}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading || !formData.image}
          >
            {loading ? 'Uploading...' : 'Upload Photo'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Upload;
