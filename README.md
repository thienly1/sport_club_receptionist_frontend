# Sport Club AI Receptionist - Frontend

A modern React PWA (Progressive Web App) for managing AI-powered voice receptionist for sport clubs.

## Features

- **Authentication** - Login, Register with JWT tokens
- **Dashboard** - Overview with stats and charts
- **Club Management** - CRUD operations for sport clubs
- **Customer Management** - Lead tracking and CRM
- **Booking System** - Reservation management
- **Conversation History** - Call transcripts and analytics
- **PWA Support** - Installable, offline-capable
- **Responsive Design** - Works on mobile, tablet, desktop

## Tech Stack

- **React 18** - UI library
- **TypeScript** - Type safety
- **Material-UI v5** - Component library
- **Redux Toolkit** - State management
- **React Query** - Server state management
- **React Router v6** - Routing
- **React Hook Form** - Form handling
- **Axios** - HTTP client
- **Recharts** - Data visualization

## Installation

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env.local

# Update .env.local with your backend URL
REACT_APP_API_BASE_URL=http://localhost:8000
```

##  Development

```bash
# Start development server
npm start

# Build for production
npm run build

# Run tests
npm test
```

The app will open at `http://localhost:3000`

##  Project Structure

```
src/
├── components/
│   ├── common/          # Reusable components
│   └── layout/          # Layout components
├── pages/
│   ├── auth/            # Login, Register
│   ├── dashboard/       # Dashboard
│   ├── clubs/           # Club management
│   ├── customers/       # Customer management
│   ├── bookings/        # Booking management
│   ├── conversations/   # Call history
│   └── settings/        # Settings
├── services/            # API services
├── store/               # Redux store
├── types/               # TypeScript types
├── theme/               # Material-UI theme
├── routes/              # Route configuration
└── App.tsx              # Main app component
```

##  Environment Variables

```env
REACT_APP_API_BASE_URL=http://localhost:8000
REACT_APP_API_TIMEOUT=30000
REACT_APP_NAME=Sport Club AI Receptionist
REACT_APP_VERSION=1.0.0
REACT_APP_ENABLE_PWA=true
```

##  Authentication

The app uses JWT tokens for authentication:
- Access token stored in localStorage
- Automatic token refresh on 401 errors
- Protected routes redirect to login
- Logout clears tokens

## PWA Features

- **Installable** - Add to home screen
- **Offline Support** - Service worker caching
- **Push Notifications** - Real-time alerts (when configured)
- **App-like Experience** - Standalone mode

## Theme Customization

Edit `src/theme/index.ts` to customize:
- Colors
- Typography
- Component styles
- Spacing

## API Integration

All API calls are centralized in `src/services/`:
- `auth.service.ts` - Authentication
- `club.service.ts` - Club management
- `customer.service.ts` - Customer management
- `booking.service.ts` - Booking management
- `conversation.service.ts` - Call history

##  Development Guide

### Adding a New Page

1. Create page component in `src/pages/`
2. Add route in `src/routes/index.tsx`
3. Update sidebar in `src/components/layout/Sidebar.tsx`

### Adding a New API Service

1. Create service in `src/services/`
2. Use axios instance from `src/services/api.ts`
3. Add TypeScript types in `src/types/index.ts`

### Using Redux

```typescript
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '@/store';

const MyComponent = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state: RootState) => state.auth);
  
  // Use state and dispatch
};
```

### Using React Query

```typescript
import { useQuery } from '@tanstack/react-query';
import { clubService } from '@/services/club.service';

const { data, isLoading, error } = useQuery({
  queryKey: ['clubs'],
  queryFn: clubService.getAll,
});
```

## Code Style

- Use TypeScript for all files
- Use functional components with hooks
- Use Material-UI components
- Follow React best practices
- Add comments for complex logic

## Building for Production

```bash
# Create production build
npm run build

# The build folder contains optimized files ready for deployment
```

##  Deployment

### Vercel (Recommended)
```bash
npm install -g vercel
vercel
```

### Netlify
```bash
npm install -g netlify-cli
netlify deploy
```

### Traditional Hosting
Upload the `build/` folder to your web server.

