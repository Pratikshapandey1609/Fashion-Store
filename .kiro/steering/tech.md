# Technology Stack

## Frontend Framework
- **React 18.3.1**: Component-based UI library
- **React Router DOM 6.8.0**: Client-side routing
- **React Scripts 5.0.1**: Build tooling via Create React App

## State Management
- **React Context API**: Used for global state (AuthContext, CartContext)
- **Redux Toolkit 1.9.0**: Available but Context API is primary pattern
- **localStorage**: Persistence for user data, cart, and mock database

## Styling
- **Tailwind CSS 3.2.0**: Utility-first CSS framework
- **PostCSS 8.4.0**: CSS processing
- **Autoprefixer 10.4.0**: Browser compatibility

## Additional Libraries
- **PropTypes 15.8.1**: Runtime type checking for React props

## Build System

### Development
```bash
npm start
```
Runs the app in development mode on http://localhost:3000 with hot reload.

### Production Build
```bash
npm build
```
Creates optimized production build in the `build/` directory.

### Testing
```bash
npm test
```
Launches the test runner in interactive watch mode.

## Mock Data Architecture

This is a **frontend-only prototype** with no backend. All data is mocked:
- Products stored in `src/services/productService.js`
- User authentication via localStorage
- AI recommendations simulated in `src/services/aiService.js`
- All API calls use `setTimeout()` to simulate network latency
