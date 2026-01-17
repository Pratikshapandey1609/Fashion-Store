# Fashion Store - AI-Powered E-Commerce Platform

An AI-powered e-commerce platform for clothing and fashion items with intelligent recommendations and personalized styling assistance.

## Project Structure

This project is organized as a monorepo with separate frontend and backend services:

```
project-root/
├── frontend/          # React application (port 3000)
│   ├── src/
│   ├── public/
│   └── package.json
│
├── backend/           # Express.js API service (port 5000)
│   ├── src/
│   ├── .env.example
│   └── package.json
│
└── .kiro/            # Kiro specs and configuration
    └── specs/
```

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn

### Setup

1. **Backend Setup:**
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your configuration
npm run dev
```

2. **Frontend Setup:**
```bash
cd frontend
npm install
npm start
```

The frontend will run on `http://localhost:3000` and the backend API on `http://localhost:5000`.

## Features

- **AI Style Assistant**: Personalized outfit recommendations
- **Occasion-Based Shopping**: Products tagged for specific occasions
- **User Authentication**: Secure login with role-based access
- **Shopping Cart & Checkout**: Full e-commerce functionality
- **Product Reviews**: User ratings and verified purchase reviews
- **Admin Panel**: Product and user management
- **Wishlist & Orders**: User account features

## Technology Stack

### Frontend
- React 18.3.1
- React Router DOM
- Tailwind CSS
- Context API for state management

### Backend
- Express.js
- MongoDB with Mongoose
- Argon2 for password hashing
- JWT for authentication
- Jest & Supertest for testing

## Documentation

- [Backend API Documentation](./backend/README.md)
- [Frontend Documentation](./frontend/README.md)
- [API Specifications](./.kiro/specs/backend-api-service/)

## Development

Each service can be developed and deployed independently:

- **Backend**: RESTful API service with MongoDB
- **Frontend**: React SPA that consumes the backend API

## License

ISC
