# VoteSphere - Secure Online Voting Platform

VoteSphere is a modern, secure, and transparent online voting platform designed for communities, teams, and campuses. It enables organizations to conduct elections with real-time results, candidate insights, and a delightful user experience.

## 🚀 Features

- **Secure Authentication**: JWT-based authentication with bcrypt password hashing
- **Election Management**: Create and manage elections with multiple candidates
- **Real-time Voting**: Cast votes with transaction safety using MongoDB replica sets
- **Live Results**: View election results in real-time with interactive charts
- **Role-based Access**: User and admin roles with appropriate permissions
- **Responsive Design**: Modern UI built with Tailwind CSS and React
- **API Rate Limiting**: Protection against abuse with configurable rate limits
- **Audit Trail**: Complete voting history and transaction logging

## 🏗️ Architecture

### Frontend (React + Vite)
- **Framework**: React 19 with Vite for fast development
- **Styling**: Tailwind CSS with custom theme and dark mode support
- **Routing**: React Router for client-side navigation
- **State Management**: React Context for authentication and election data
- **HTTP Client**: Axios with interceptors for authentication
- **Animations**: Framer Motion for smooth transitions
- **Charts**: Recharts for election result visualizations

### Backend (Node.js + Express)
- **Runtime**: Node.js with ES modules
- **Framework**: Express.js with middleware stack
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT tokens with configurable expiration
- **Security**: Helmet for headers, CORS for cross-origin requests
- **Validation**: Joi for input validation
- **Error Handling**: Custom error classes and middleware
- **Logging**: Morgan for HTTP request logging
- **Rate Limiting**: Express rate limit middleware

### Database Schema

#### User Model
```javascript
{
  name: String (required, 2-100 chars),
  email: String (required, unique, lowercase),
  password: String (required, min 6 chars, hashed),
  role: String (enum: ['user', 'admin'], default: 'user')
}
```

#### Election Model
```javascript
{
  title: String (required, max 160 chars),
  description: String (required, max 1000 chars),
  candidates: [{
    name: String (required),
    image: String,
    description: String,
    votes: Number (default: 0)
  }],
  startDate: Date (required),
  endDate: Date (required),
  isActive: Boolean (default: true)
}
```

#### Vote Model
```javascript
{
  user: ObjectId (ref: User, required),
  election: ObjectId (ref: Election, required),
  candidateIndex: Number (required, min: 0)
}
```

## 🔄 User Workflow

```mermaid
graph TD
    A[User Visits Site] --> B{Authenticated?}
    B -->|No| C[View Public Elections]
    B -->|Yes| D[Access Dashboard]
    
    C --> E[Register/Login]
    E --> D
    
    D --> F[Browse Elections]
    F --> G{Active Election?}
    G -->|Yes| H[View Details]
    G -->|No| I[View Results]
    
    H --> J{Has Voted?}
    J -->|No| K[Cast Vote]
    J -->|Yes| L[View Your Vote]
    
    K --> M[Transaction Process]
    M --> N[Update Vote Count]
    M --> O[Record Vote]
    
    L --> P[View Results]
    I --> P
    
    D --> Q{Admin User?}
    Q -->|Yes| R[Admin Panel]
    R --> S[Create Election]
    R --> T[Manage Elections]
```

## 📋 Tech Stack

### Frontend
- React 19.2.4
- Vite 8.0.1
- Tailwind CSS 4.2.2
- React Router DOM 6.26.2
- Axios 1.14.0
- Framer Motion 11.0.0
- Recharts 2.12.7

### Backend
- Node.js (ES Modules)
- Express 4.19.2
- MongoDB 8.2.6
- Mongoose 8.6.3
- JWT 9.0.2
- bcryptjs 2.4.3
- Joi 17.12.3
- Helmet 7.1.0
- CORS 2.8.5
- Morgan 1.10.0
- Express Rate Limit 7.4.1

### Development Tools
- ESLint 9.39.4
- Nodemon 3.1.4
- Vite React Plugin 6.0.1

## 🚀 Installation & Setup

### Prerequisites
- Node.js 18+
- MongoDB 8.2+
- npm or yarn

### Backend Setup

1. **Clone and navigate to server directory:**
   ```bash
   cd server
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Environment Configuration:**
   Create `.env` file in server directory:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb://localhost:27017/votingapp?replicaSet=rs0
   JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
   JWT_EXPIRES_IN=7d
   CLIENT_ORIGIN=http://localhost:5173
   RATE_LIMIT_WINDOW_MS=900000
   RATE_LIMIT_MAX=120
   SEED_ADMIN_EMAIL=admin@votesphere.app
   SEED_ADMIN_PASSWORD=Admin123!
   SEED_ADMIN_NAME=VoteSphere Admin
   ```

4. **Start MongoDB with replica set:**
   ```bash
   # Create data directory
   mkdir C:\data\db
   
   # Start MongoDB
   mongod --dbpath "C:\data\db" --replSet rs0
   ```

5. **Initialize replica set:**
   ```bash
   mongosh
   rs.initiate()
   ```

6. **Seed database (optional):**
   ```bash
   npm run seed
   ```

7. **Start backend server:**
   ```bash
   npm run dev
   ```

### Frontend Setup

1. **Navigate to root directory:**
   ```bash
   cd ..
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Environment Configuration (optional):**
   Create `.env` file in root directory:
   ```env
   VITE_API_BASE_URL=http://localhost:5000/api
   ```

4. **Start development server:**
   ```bash
   npm run dev
   ```

### Production Build

1. **Build frontend:**
   ```bash
   npm run build
   ```

2. **Start backend in production:**
   ```bash
   cd server
   npm start
   ```

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user info

### Elections
- `GET /api/elections` - Get all elections (with pagination)
- `GET /api/elections/:id` - Get election by ID
- `POST /api/elections` - Create new election (admin only)
- `PUT /api/elections/:id` - Update election (admin only)

### Voting
- `GET /api/vote/me` - Get user's votes
- `POST /api/vote` - Cast a vote

### Health Check
- `GET /api/health` - Server health status

## 🔐 Security Features

- **Password Hashing**: bcrypt with salt rounds
- **JWT Authentication**: Secure token-based auth
- **Input Validation**: Joi schema validation
- **Rate Limiting**: Configurable request limits
- **CORS Protection**: Configured allowed origins
- **Security Headers**: Helmet middleware
- **Transaction Safety**: MongoDB replica set transactions

## 🎨 UI Components

### Core Components
- **Button**: Reusable button with variants (primary, secondary, danger)
- **InputField**: Form input with validation and error display
- **Modal**: Overlay modal for confirmations and forms
- **Toast**: Notification system for user feedback
- **Skeleton**: Loading placeholders
- **Spinner**: Loading indicators

### Layout Components
- **Navbar**: Navigation with theme toggle and auth status
- **Footer**: Site footer with links
- **MainLayout**: Public pages layout
- **DashboardLayout**: Authenticated user layout

### Page Components
- **Home**: Landing page with election overview
- **Login/Signup**: Authentication forms
- **Dashboard**: User election participation overview
- **ElectionDetails**: Individual election view with voting
- **Results**: Election results with charts
- **Admin**: Admin panel for election management

## 🔄 State Management

### AuthContext
Manages user authentication state, login/logout, and token persistence.

### ElectionContext
Handles election data fetching, user votes, and results loading.

### UIContext
Manages UI state like toasts, modals, and theme preferences.

## 🗃️ Database Operations

### Transaction Logic
Voting uses MongoDB transactions to ensure data consistency:
1. Start session and transaction
2. Create vote record
3. Increment candidate vote count
4. Commit transaction or abort on error

### Indexing
- Elections: `isActive`, `startDate`, `endDate`
- Votes: Unique compound index on `user` + `election`

## 🧪 Testing

### Manual Testing Checklist
- User registration and login
- Election creation (admin)
- Voting process with transaction rollback on failure
- Results viewing and chart rendering
- Responsive design across devices
- Dark/light theme switching

### API Testing
Use tools like Postman or Insomnia to test endpoints with proper authentication headers.

## 🚀 Deployment

### Environment Variables
Ensure all environment variables are set in production:
- Use strong JWT secrets
- Configure production MongoDB URI
- Set appropriate CORS origins
- Enable production logging

### Build Process
1. Build frontend assets
2. Deploy backend with PM2 or similar
3. Configure reverse proxy (nginx)
4. Set up SSL certificates

## 🤝 Contributing

1. Fork the repository
2. Create feature branch
3. Make changes with proper commit messages
4. Test thoroughly
5. Submit pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 📞 Support

For support or questions, please open an issue on GitHub or contact the development team.

---

Built with ❤️ using React, Node.js, and MongoDB# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
#   M i n i - P r o j e c t 
 
 #   M i n i P r o j e c t  
 #   M i n i P r o j e c t  
 #   M i n i P r o j e c t  
 #   M i n i P r o j e c t  
 #   M i n i P r o j e c t  
 