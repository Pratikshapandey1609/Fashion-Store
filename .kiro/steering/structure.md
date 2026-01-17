# Project Structure

## Directory Organization

```
src/
├── components/          # React components organized by feature
│   ├── Admin/          # Admin panel components
│   ├── AI/             # AI assistant components (legacy)
│   ├── AIAssistant/    # AI assistant components (current)
│   ├── Auth/           # Authentication (Login, Signup, ProtectedRoute)
│   ├── Cart/           # Shopping cart sidebar
│   ├── Categories/     # Category browsing
│   ├── Checkout/       # Checkout flow
│   ├── HomePage/       # Landing page
│   ├── Navigation/     # Navigation bar
│   ├── Orders/         # Order history
│   ├── ProductDetail/  # Product detail page and subcomponents
│   ├── Products/       # Product listing page
│   ├── Profile/        # User profile management
│   ├── Wishlist/       # Saved items
│   └── shared/         # Reusable components (LoadingSpinner, StarRating)
├── contexts/           # React Context providers
│   ├── AuthContext.js  # Authentication state and methods
│   └── CartContext.js  # Shopping cart state and methods
├── services/           # Business logic and data fetching
│   ├── aiService.js
│   ├── aiRecommendationService.js
│   └── productService.js
├── types/              # Type definitions and constants
│   └── index.js        # UserRole enum and other types
├── utils/              # Helper functions
│   ├── imageUtils.js   # Image handling utilities
│   └── permissions.js  # Role-based access control
├── App.js              # Main app component with routing
├── index.js            # React entry point
└── index.css           # Global styles and Tailwind imports
```

## Component Architecture

### Feature-Based Organization
Components are grouped by feature/page rather than by type. Each feature folder contains all related components.

### Component Patterns
- **Page Components**: Top-level route components (e.g., `HomePage.js`, `ProductsPage.js`)
- **Feature Components**: Domain-specific components within feature folders
- **Shared Components**: Reusable UI components in `components/shared/`

### Context Providers
- Wrap the entire app in `App.js`
- Provide global state without prop drilling
- Pattern: `AuthProvider` and `CartProvider` at root level

## Routing Structure

All routes defined in `src/App.js`:
- Public routes: `/`, `/login`, `/signup`, `/products`, `/product/:id`
- Protected routes: `/profile`, `/orders`, `/wishlist`
- Admin routes: `/admin/*` (requires admin role)
- AI Assistant: `/ai-assistant`

## Naming Conventions

- **Components**: PascalCase (e.g., `ProductDetail.js`)
- **Utilities/Services**: camelCase (e.g., `productService.js`)
- **Contexts**: PascalCase with "Context" suffix (e.g., `AuthContext.js`)
- **CSS Classes**: Tailwind utility classes (lowercase with hyphens)
