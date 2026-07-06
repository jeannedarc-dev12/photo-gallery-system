# Online Photo Gallery & Storage System

A complete, modern, professional photo gallery and storage system built with React.js and Node.js/Express with MySQL database.

## Features

- **Beautiful Gallery Display**: Responsive photo cards with hover effects
- **High Quality Storage**: Images stored in original quality without compression
- **Admin Dashboard**: Complete admin panel with statistics and management tools
- **Secure Authentication**: JWT-based authentication with bcrypt password hashing
- **Share System**: Generate unique share links for individual photos
- **Search & Filter**: Search by title and filter by category
- **Responsive Design**: Works on desktop, tablet, and mobile devices

## User Roles

### Administrator
- **Username**: `admin`
- **Password**: `admin123`

### Visitor Permissions
Visitors can:
- View Home Page
- Browse Gallery
- Open Photo Details
- Search Photos
- View High Quality Images

Visitors cannot:
- Upload, edit, delete, download, or share photos
- Access admin pages

### Admin Permissions
Only admin can:
- Login/Logout
- Upload Photos
- Delete Photos
- Edit Photo Details
- Share Photos
- Generate Share Links
- Download Original Images
- View Dashboard Statistics

## Technology Stack

### Frontend
- React.js 18
- React Router DOM 6
- Vite 5
- Pure CSS3 (No UI frameworks)

### Backend
- Node.js
- Express.js 4
- MySQL 2
- Multer (Image uploads)
- JWT (Authentication)
- bcryptjs (Password hashing)

## Project Structure

```
photo-gallery/
├── client/                 # Frontend React application
│   ├── public/
│   ├── src/
│   │   ├── components/      # Reusable components
│   │   │   ├── Footer.jsx
│   │   │   ├── LoadingSpinner.jsx
│   │   │   ├── Modal.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── PhotoCard.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   └── SearchBar.jsx
│   │   ├── context/         # React context
│   │   │   └── AuthContext.jsx
│   │   ├── pages/           # Page components
│   │   │   ├── AdminLogin.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Gallery.jsx
│   │   │   ├── Home.jsx
│   │   │   ├── ManagePhotos.jsx
│   │   │   ├── NotFound.jsx
│   │   │   ├── PhotoDetails.jsx
│   │   │   ├── Settings.jsx
│   │   │   ├── ShareView.jsx
│   │   │   └── Upload.jsx
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── server/                  # Backend Express application
│   ├── config/
│   │   └── database.js      # MySQL connection pool
│   ├── controllers/
│   │   ├── authController.js
│   │   └── photoController.js
│   ├── middleware/
│   │   ├── auth.js          # JWT verification
│   │   └── upload.js        # Multer configuration
│   ├── routes/
│   │   ├── auth.js
│   │   └── photos.js
│   ├── server.js            # Main server file
│   ├── package.json
│   └── .env.example
│
├── database/
│   └── init.sql             # MySQL database schema
│
├── uploads/                 # Photo storage directory
│   └── .gitkeep
│
└── README.md
```

## Installation & Setup

### Prerequisites
- Node.js 18+
- MySQL 8.0+
- npm or yarn

### Step 1: Database Setup

1. Create a MySQL database:
```sql
CREATE DATABASE photo_gallery;
```

2. Run the SQL script located at `database/init.sql`:
```bash
mysql -u root -p photo_gallery < database/init.sql
```

Or manually execute the SQL in your MySQL client.

### Step 2: Backend Setup

1. Navigate to the server directory:
```bash
cd server
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file from `.env.example`:
```bash
cp .env.example .env
```

4. Update `.env` with your database credentials:
```env
PORT=5000
NODE_ENV=development
JWT_SECRET=your_jwt_secret_key_change_this_in_production
JWT_EXPIRES_IN=7d
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=photo_gallery
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin123
```

5. Start the server:
```bash
npm start
```

The server will run on `http://localhost:5000`

### Step 3: Frontend Setup

1. Open a new terminal and navigate to the client directory:
```bash
cd client
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:3000`

### Step 4: Access the Application

- **Public Gallery**: `http://localhost:3000`
- **Admin Login**: `http://localhost:3000/admin/login`
- **Admin Dashboard**: `http://localhost:3000/admin/dashboard`

**Default Admin Credentials**:
- Username: `admin`
- Password: `admin123`

## API Endpoints

### Authentication
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/login` | Admin login | No |
| GET | `/api/auth/verify` | Verify JWT token | Yes |
| POST | `/api/auth/logout` | Admin logout | Yes |

### Photos
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/photos` | Get all photos (paginated) | No |
| GET | `/api/photos/categories` | Get all categories | No |
| GET | `/api/photos/:id` | Get single photo | No |
| GET | `/api/photos/share/:code` | Get shared photo | No |
| POST | `/api/photos/upload` | Upload photo | Yes |
| PUT | `/api/photos/:id` | Update photo | Yes |
| DELETE | `/api/photos/:id` | Delete photo | Yes |
| GET | `/api/photos/:id/download` | Download photo | Yes |
| POST | `/api/photos/:id/share` | Generate share link | Yes |
| GET | `/api/photos/admin/stats` | Get statistics | Yes |

## Upload Guidelines

- **Supported formats**: JPG, PNG, JPEG, WEBP
- **Maximum file size**: 20MB
- **Images are stored in original quality**
- **No compression or resizing applied**

## Security Features

- JWT-based authentication
- bcrypt password hashing (10 rounds)
- Protected admin routes
- File type validation
- File size limits
- SQL injection prevention (parameterized queries)
- CORS enabled

## Screenshots

### Home Page
Beautiful hero section with search functionality and latest photos display.

### Gallery Page
Responsive grid layout with category filters and search.

### Photo Details
Full-size image view with zoom effect and metadata display.

### Admin Login
Secure login page with remember me functionality.

### Admin Dashboard
Statistics cards, quick actions, and recent photos table.

### Upload Page
Drag and drop upload with preview and form validation.

### Manage Photos
Table view with edit, delete, share, and download actions.

## License

MIT License

## Author

Photo Gallery Development Team
