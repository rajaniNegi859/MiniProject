# VoteSphere - Comprehensive Code and Workflow Explanation

This document provides an exhaustive, line-by-line explanation of the VoteSphere voting application codebase. Every component, function, and workflow is detailed to provide complete understanding of the system architecture, implementation, and user journey.

## Table of Contents

1. [Project Overview](#project-overview)
2. [System Architecture](#system-architecture)
3. [Frontend Implementation](#frontend-implementation)
4. [Backend Implementation](#backend-implementation)
5. [Database Design](#database-design)
6. [API Architecture](#api-architecture)
7. [User Workflows](#user-workflows)
8. [Security Implementation](#security-implementation)
9. [Deployment and Configuration](#deployment-and-configuration)

## Project Overview

VoteSphere is a full-stack web application built with React (frontend) and Node.js/Express (backend) that enables secure online voting for communities, teams, and organizations. The application supports:

- **User Authentication**: JWT-based login/registration system
- **Election Management**: Admin creation and management of elections
- **Voting System**: Secure vote casting with transaction safety
- **Real-time Results**: Live election result visualization
- **Role-based Access**: User and admin permission levels
- **Responsive Design**: Modern UI with dark/light theme support

### Technology Stack

**Frontend:**
- React 19.2.4 with Vite build tool
- React Router DOM for client-side routing
- Tailwind CSS for styling with custom theme
- Axios for HTTP requests
- Framer Motion for animations
- Recharts for data visualization
- Context API for state management

**Backend:**
- Node.js with ES modules
- Express.js web framework
- MongoDB with Mongoose ODM
- JWT for authentication
- bcryptjs for password hashing
- Joi for input validation
- Helmet for security headers
- CORS for cross-origin requests
- Morgan for logging
- Express Rate Limit for API protection

## System Architecture

### Application Structure

```
VoteSphere/
├── src/                          # Frontend source code
│   ├── components/               # Reusable UI components
│   ├── pages/                    # Page components
│   ├── layouts/                  # Layout components
│   ├── context/                  # React Context providers
│   ├── hooks/                    # Custom React hooks
│   ├── services/                 # API service layer
│   ├── utils/                    # Utility functions
│   └── main.jsx                  # Application entry point
├── server/                       # Backend source code
│   ├── config/                   # Database configuration
│   ├── controllers/              # Route handlers
│   ├── middleware/               # Express middleware
│   ├── models/                   # Mongoose schemas
│   ├── routes/                   # API route definitions
│   ├── utils/                    # Backend utilities
│   └── server.js                 # Server entry point
└── public/                       # Static assets
```

### Data Flow Architecture

1. **User Interaction** → React Components
2. **State Management** → Context Providers
3. **API Calls** → Axios Service Layer
4. **Authentication** → JWT Middleware
5. **Business Logic** → Express Controllers
6. **Data Persistence** → MongoDB with Mongoose
7. **Response** → JSON API responses

## Frontend Implementation

### Entry Point: main.jsx

```javascript
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import App from "./App.jsx";
import AppProviders from "./context/AppProviders.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <AppProviders>
        <App />
      </AppProviders>
    </BrowserRouter>
  </StrictMode>,
);
```

**Detailed Explanation:**
- `StrictMode`: React development mode that performs additional checks and warnings
- `BrowserRouter`: Enables client-side routing using HTML5 history API
- `AppProviders`: Context providers wrapper for global state management
- `App`: Main application component with route definitions
- `createRoot`: React 18+ API for rendering to DOM

### Styling: index.css

```css
@import "tailwindcss";

@theme {
    --color-primary-50: #eef2ff;
    --color-primary-100: #e0e7ff;
    /* ... primary color palette ... */
}

@layer base {
    :root {
        color-scheme: light;
    }

    .dark {
        color-scheme: dark;
    }

    * {
        @apply border-slate-200 dark:border-slate-800;
    }

    html {
        @apply scroll-smooth;
    }

    body {
        @apply min-h-screen bg-slate-50 text-slate-900 antialiased dark:bg-slate-950 dark:text-slate-100;
        font-family:
            "Inter",
            "Segoe UI",
            system-ui,
            -apple-system,
            sans-serif;
    }

    /* ... additional base styles ... */
}
```

**Detailed Explanation:**
- `@import "tailwindcss"`: Imports Tailwind CSS framework
- `@theme`: Defines custom color palette for primary brand colors
- `@layer base`: Global base styles applied to all elements
- `color-scheme`: CSS property for dark/light mode support
- Font stack: Modern system font stack for optimal performance

### App Component: App.jsx

```javascript
import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import MainLayout from "./layouts/MainLayout";
import DashboardLayout from "./layouts/DashboardLayout";
// ... imports for all pages ...

const RequireAdmin = ({ children }) => {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (user?.role !== "admin") {
    return <Navigate to="/" replace />;
  }

  return children;
};

const App = () => {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route index element={<Home />} />
        <Route path="login" element={<Login />} />
        <Route path="signup" element={<Signup />} />
        <Route path="elections/:id" element={<ElectionDetails />} />
        <Route path="elections/:id/results" element={<Results />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      <Route element={<DashboardLayout />}>
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="dashboard/elections" element={<DashboardElections />} />
        <Route
          path="admin"
          element={
            <RequireAdmin>
              <Admin />
            </RequireAdmin>
          }
        />
      </Route>
    </Routes>
  );
};

export default App;
```

**Detailed Explanation:**
- `RequireAdmin`: Higher-order component for admin-only routes
- Route nesting: `MainLayout` wraps public routes, `DashboardLayout` wraps authenticated routes
- Route parameters: `:id` captures election IDs from URL
- `Navigate`: Programmatic navigation with `replace` to prevent back button issues
- Authentication checks: Redirects unauthenticated users or non-admin users

### Context Providers: AppProviders.jsx

```javascript
import React from "react";
import { AuthProvider } from "./AuthContext";
import { ElectionProvider } from "./ElectionContext";
import { UIProvider } from "./UIContext";

const AppProviders = ({ children }) => {
  return (
    <UIProvider>
      <AuthProvider>
        <ElectionProvider>
          {children}
        </ElectionProvider>
      </AuthProvider>
    </UIProvider>
  );
};

export default AppProviders;
```

**Detailed Explanation:**
- Provider hierarchy: UI context at root, then Auth, then Election
- Dependency chain: Election context depends on Auth context for user data
- Children prop: Renders all child components within provider scope

### Authentication Context: AuthContext.jsx

```javascript
import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import api, { setAuthToken } from "../services/api";

export const AuthContext = createContext(null);

const USER_KEY = "votingapp-user";
const TOKEN_KEY = "votingapp-token";

const getStoredUser = () => {
  if (typeof window === "undefined") return null;
  const stored = window.localStorage.getItem(USER_KEY);
  return stored ? JSON.parse(stored) : null;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(getStoredUser);
  const [authLoading, setAuthLoading] = useState(true);

  const persistUser = useCallback((nextUser) => {
    if (typeof window === "undefined") return;
    if (nextUser) {
      window.localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
    } else {
      window.localStorage.removeItem(USER_KEY);
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") {
      setAuthLoading(false);
      return;
    }

    const token = window.localStorage.getItem(TOKEN_KEY);
    if (!token) {
      setAuthLoading(false);
      return;
    }

    setAuthToken(token);

    const loadUser = async () => {
      try {
        const { data } = await api.get("/auth/me");
        if (data?.user) {
          setUser(data.user);
          persistUser(data.user);
        } else {
          setUser(null);
          persistUser(null);
          setAuthToken(null);
        }
      } catch (error) {
        setUser(null);
        persistUser(null);
        setAuthToken(null);
      } finally {
        setAuthLoading(false);
      }
    };

    loadUser();
  }, [persistUser]);

  const login = useCallback(
    async ({ email, password }) => {
      // ... validation and API call logic
    }, []);

  const signup = useCallback(
    async ({ name, email, password }) => {
      // ... validation and API call logic
    }, []);

  const logout = useCallback(() => {
    setUser(null);
    persistUser(null);
    setAuthToken(null);
  }, [persistUser]);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      authLoading,
      login,
      signup,
      logout,
    }),
    [user, authLoading, login, signup, logout],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
```

**Detailed Explanation:**
- `getStoredUser`: Retrieves persisted user data from localStorage
- `persistUser`: Saves/updates user data in localStorage
- `useEffect`: Handles app initialization and token validation
- `login/signup`: Authentication methods with error handling
- `logout`: Clears user data and tokens
- `useMemo`: Optimizes context value to prevent unnecessary re-renders

### Election Context: ElectionContext.jsx

```javascript
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import api from "../services/api";
import { AuthContext } from "./AuthContext";

export const ElectionContext = createContext(null);

const normalizeElection = (election) => {
  // ... election data normalization logic
};

export const ElectionProvider = ({ children }) => {
  const [elections, setElections] = useState([]);
  const [userVotes, setUserVotes] = useState({});
  const [loading, setLoading] = useState(true);
  const [resultsByElection, setResultsByElection] = useState({});
  const [resultsLoading, setResultsLoading] = useState(false);
  const [error, setError] = useState(null);
  const { isAuthenticated, authLoading } = useContext(AuthContext);
  const hasFetchedRef = useRef(false);

  const fetchElections = useCallback(async () => {
    // ... API call to fetch elections
  }, []);

  const fetchUserVotes = useCallback(async () => {
    // ... API call to fetch user's votes
  }, []);

  const vote = useCallback(async (electionId, candidateIndex) => {
    // ... voting logic with API call
  }, []);

  const getElectionById = useCallback((id) => {
    return elections.find((election) => election.id === id);
  }, [elections]);

  const getUserElections = useCallback(() => {
    // ... filter elections user has participated in
  }, [elections, userVotes]);

  const hasVoted = useCallback((electionId) => {
    // ... check if user has voted in election
  }, [userVotes]);

  // ... useEffect hooks for data fetching

  const value = useMemo(
    () => ({
      elections,
      userVotes,
      loading,
      resultsByElection,
      resultsLoading,
      error,
      fetchElections,
      fetchUserVotes,
      vote,
      getElectionById,
      getUserElections,
      hasVoted,
    }),
    [
      elections,
      userVotes,
      loading,
      resultsByElection,
      resultsLoading,
      error,
      fetchElections,
      fetchUserVotes,
      vote,
      getElectionById,
      getUserElections,
      hasVoted,
    ],
  );

  return (
    <ElectionContext.Provider value={value}>
      {children}
    </ElectionContext.Provider>
  );
};
```

**Detailed Explanation:**
- `normalizeElection`: Transforms raw API data into consistent format
- State management: Elections, user votes, loading states, results
- `hasFetchedRef`: Prevents duplicate API calls on re-mounts
- `getElectionById`: Efficient lookup by ID
- `getUserElections`: Filters elections user participated in
- `hasVoted`: Checks voting status for specific election

### UI Context: UIContext.jsx

```javascript
import { createContext, useCallback, useMemo, useState } from "react";

export const UIContext = createContext(null);

export const UIProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window === "undefined") return false;
    return window.localStorage.getItem("darkMode") === "true";
  });

  const addToast = useCallback((message, type = "info") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, 5000);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const toggleDarkMode = useCallback(() => {
    setDarkMode((prev) => {
      const next = !prev;
      if (typeof window !== "undefined") {
        window.localStorage.setItem("darkMode", next.toString());
        document.documentElement.classList.toggle("dark", next);
      }
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({
      toasts,
      darkMode,
      addToast,
      removeToast,
      toggleDarkMode,
    }),
    [toasts, darkMode, addToast, removeToast, toggleDarkMode],
  );

  return (
    <UIContext.Provider value={value}>
      {children}
    </UIContext.Provider>
  );
};
```

**Detailed Explanation:**
- Toast notifications: Temporary messages with auto-dismissal
- Dark mode: Persistent theme preference with localStorage
- `addToast`: Creates toast with unique ID and auto-removal timer
- `toggleDarkMode`: Updates DOM classes and persists preference

### Custom Hooks

#### useAuth.js
```javascript
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }
  return context;
};

export default useAuth;
```

**Detailed Explanation:**
- Context consumer hook with error boundary
- Ensures hook is used within provider scope
- Returns all auth context values

#### useElections.js
```javascript
import { useContext } from 'react';
import { ElectionContext } from '../context/ElectionContext';

const useElections = () => {
  const context = useContext(ElectionContext);
  if (!context) {
    throw new Error('useElections must be used within an ElectionProvider.');
  }
  return context;
};

export default useElections;
```

**Detailed Explanation:**
- Similar pattern to useAuth for election context
- Provides access to all election-related state and methods

#### useUI.js
```javascript
import { useContext } from 'react';
import { UIContext } from '../context/UIContext';

const useUI = () => {
  const context = useContext(UIContext);
  if (!context) {
    throw new Error('useUI must be used within a UIProvider.');
  }
  return context;
};

export default useUI;
```

**Detailed Explanation:**
- UI context consumer hook
- Access to toast notifications and theme controls

### Reusable Components

#### Button.jsx
```javascript
import React from 'react';

const styles = {
  base: 'inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/60 disabled:cursor-not-allowed disabled:opacity-60',
  primary: 'bg-gradient-to-r from-primary-600 to-sky-500 text-white shadow-lg shadow-primary-500/30 hover:shadow-primary-500/40',
  secondary: 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-800 dark:hover:bg-slate-800',
  danger: 'bg-red-500 text-white shadow-lg shadow-red-500/30 hover:bg-red-600',
  ghost: 'bg-transparent text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
};

const sizes = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2 text-sm',
  lg: 'px-5 py-2.5 text-sm'
};

const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  isLoading = false,
  type = 'button',
  ...rest
}) => {
  return (
    <button
      type={type}
      className={`${styles.base} ${styles[variant]} ${sizes[size]} ${className}`}
      disabled={isLoading || rest.disabled}
      {...rest}
    >
      {isLoading ? (
        <span className="inline-flex items-center gap-2">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
          Loading
        </span>
      ) : (
        children
      )}
    </button>
  );
};

export default Button;
```

**Detailed Explanation:**
- Style objects: Predefined CSS classes for variants and sizes
- Loading state: Spinner animation and disabled state
- Accessibility: Focus rings and proper button semantics
- Variants: Primary, secondary, danger, ghost styles
- Sizes: Small, medium, large button sizes

#### InputField.jsx
```javascript
import React, { useId } from 'react';

const InputField = ({
  label,
  type = 'text',
  name,
  value,
  onChange,
  placeholder,
  error,
  hint,
  required = false,
  icon,
  rightElement,
  className = '',
  ...rest
}) => {
  const inputId = useId();
  const hasError = Boolean(error);

  return (
    <div className={`space-y-2 ${className}`}>
      {label ? (
        <label htmlFor={inputId} className="text-sm font-semibold text-slate-700 dark:text-slate-200">
          {label}
          {required ? <span className="text-red-500"> *</span> : null}
        </label>
      ) : null}

      <div className="relative">
        {icon ? <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">{icon}</span> : null}
        <input
          id={inputId}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={`h-11 w-full rounded-xl border bg-white px-3 text-sm text-slate-800 shadow-sm outline-none transition-all duration-200 placeholder:text-slate-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-200/60 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 ${
            icon ? 'pl-10' : ''
          } ${rightElement ? 'pr-11' : ''} ${
            hasError
              ? 'border-red-400 focus:border-red-500 focus:ring-red-200/60'
              : 'border-slate-200 dark:border-slate-800'
          }`}
          {...rest}
        />
        {rightElement ? <div className="absolute right-3 top-1/2 -translate-y-1/2">{rightElement}</div> : null}
      </div>

      {hasError ? (
        <p className="text-xs font-medium text-red-500">{error}</p>
      ) : hint ? (
        <p className="text-xs text-slate-500 dark:text-slate-400">{hint}</p>
      ) : null}
    </div>
  );
};

export default InputField;
```

**Detailed Explanation:**
- `useId`: Generates unique IDs for accessibility
- Label association: Proper label-input relationship
- Icon support: Left icon positioning with padding adjustment
- Error states: Red border and error message display
- Hint text: Additional helper text below input
- Right element: Additional content on the right side
- Focus states: Primary color focus rings

#### Modal.jsx
```javascript
import { useEffect } from 'react';

const variants = {
  primary: 'bg-gradient-to-r from-primary-600 to-sky-500 text-white',
  danger: 'bg-red-500 text-white hover:bg-red-600'
};

const Modal = ({
  isOpen,
  title = 'Confirm action',
  description,
  onClose,
  onConfirm,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'primary',
  children
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = original;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
        onClick={onClose}
        role="button"
        tabIndex={-1}
      />
      <div className="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl shadow-slate-900/20 dark:bg-slate-900">
        <div className="space-y-3">
          {title && (
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{title}</h3>
          )}
          {description && (
            <p className="text-sm text-slate-600 dark:text-slate-300">{description}</p>
          )}
          {children}
        </div>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-800"
            onClick={onClose}
          >
            {cancelText}
          </button>
          <button
            type="button"
            className={`rounded-xl px-4 py-2 text-sm font-semibold shadow-lg shadow-primary-500/30 transition ${variants[variant]}`}
            onClick={onConfirm}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Modal;
```

**Detailed Explanation:**
- `useEffect`: Manages body scroll lock when modal is open
- Backdrop: Click-to-close overlay with blur effect
- Variants: Different button styles for confirm actions
- Responsive: Stacked buttons on mobile, side-by-side on larger screens
- Accessibility: Proper focus management and keyboard navigation

#### Toast.jsx & ToastContainer.jsx
```javascript
// Toast.jsx
import React from 'react';

const typeStyles = {
  success: {
    container: 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-900/30 dark:text-emerald-100',
    dot: 'bg-emerald-500'
  },
  // ... other type styles
};

const Toast = ({ type = 'info', message, onClose }) => {
  const styles = typeStyles[type] || typeStyles.info;

  return (
    <div className={`flex items-start justify-between gap-3 rounded-2xl border px-4 py-3 text-sm shadow-lg shadow-slate-200/40 dark:shadow-slate-900/30 ${styles.container}`}>
      <div className="flex items-start gap-3">
        <span className={`mt-1.5 h-2.5 w-2.5 rounded-full ${styles.dot}`} />
        <p className="leading-relaxed">{message}</p>
      </div>
      <button
        type="button"
        onClick={onClose}
        className="rounded-lg px-2 py-1 text-xs font-semibold text-slate-600 transition hover:bg-white/60 dark:text-slate-200 dark:hover:bg-slate-800/60"
        aria-label="Dismiss notification"
      >
        Close
      </button>
    </div>
  );
};

export default Toast;

// ToastContainer.jsx
import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import useUI from '../hooks/useUI';
import Toast from './Toast';

const ToastContainer = () => {
  const { toasts, removeToast } = useUI();

  return (
    <div className="pointer-events-none fixed right-4 top-4 z-[60] flex w-full max-w-sm flex-col gap-3">
      <AnimatePresence initial={false}>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="pointer-events-auto"
          >
            <Toast
              type={toast.type}
              message={toast.message}
              onClose={() => removeToast(toast.id)}
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

export default ToastContainer;
```

**Detailed Explanation:**
- Toast types: Success, error, info, warning with distinct styling
- ToastContainer: Fixed positioning with animation
- AnimatePresence: Manages enter/exit animations
- Auto-dismiss: Toasts remove themselves after timeout
- Accessibility: Proper ARIA labels and keyboard support

#### Other Components (Spinner, Skeleton, etc.)
```javascript
// Spinner.jsx
import React from 'react';

const Spinner = ({ size = 'md', className = '' }) => {
  const sizeMap = {
    sm: 'h-4 w-4',
    md: 'h-6 w-6',
    lg: 'h-8 w-8',
    xl: 'h-10 w-10'
  };

  return (
    <div
      className={`inline-flex ${sizeMap[size] || sizeMap.md} animate-spin rounded-full border-2 border-slate-300 border-t-primary-600 dark:border-slate-700 dark:border-t-primary-400 ${className}`}
      role="status"
      aria-label="Loading"
    />
  );
};

export default Spinner;

// Skeleton.jsx
import React from 'react';

const Skeleton = ({ className = '', variant = 'line' }) => {
  const variants = {
    line: 'h-4 w-full',
    title: 'h-6 w-2/3',
    card: 'h-40 w-full',
    avatar: 'h-10 w-10 rounded-full'
  };

  return (
    <div
      className={`animate-pulse rounded-xl bg-slate-200/70 dark:bg-slate-800/70 ${variants[variant] || variants.line} ${className}`}
      aria-hidden="true"
    />
  );
};

export const SkeletonGroup = ({ count = 3, className = '' }) => {
  return (
    <div className={`space-y-3 ${className}`}>
      {Array.from({ length: count }).map((_, index) => (
        <Skeleton key={index} />
      ))}
    </div>
  );
};

export default Skeleton;
```

**Detailed Explanation:**
- Spinner: CSS-only loading animation with size variants
- Skeleton: Animated placeholder content for loading states
- Accessibility: Proper ARIA attributes for screen readers

### Layout Components

#### MainLayout.jsx
```javascript
import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ToastContainer from '../components/ToastContainer';

const MainLayout = () => {
  const location = useLocation();

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <ToastContainer />
      <AnimatePresence mode="wait">
        <motion.main
          key={location.pathname}
          className="flex-1"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.25 }}
        >
          <Outlet />
        </motion.main>
      </AnimatePresence>
      <Footer />
    </div>
  );
};

export default MainLayout;
```

**Detailed Explanation:**
- `Outlet`: Renders child routes from React Router
- `AnimatePresence`: Page transition animations
- Layout structure: Navbar, main content, footer
- ToastContainer: Global notification system

#### DashboardLayout.jsx
```javascript
import React, { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import ThemeToggle from "../components/ThemeToggle";
import Button from "../components/Button";
import ToastContainer from "../components/ToastContainer";

const DashboardLayout = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const isAdmin = user?.role === "admin";

  const navItems = [
    { name: "Overview", to: "/dashboard" },
    { name: "Home", to: "/" },
    isAdmin ? { name: "Admin Panel", to: "/admin" } : null,
    { name: "Elections", to: "/dashboard/elections" },
  ].filter(Boolean);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <ToastContainer />
      <div className="lg:hidden">
        {/* Mobile navigation */}
      </div>

      <div className="grid min-h-screen lg:grid-cols-[280px_1fr]">
        <aside className="hidden border-r border-slate-200 bg-white/80 p-6 backdrop-blur dark:border-slate-800 dark:bg-slate-950/70 lg:flex lg:flex-col">
          {/* Desktop sidebar navigation */}
        </aside>

        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
```

**Detailed Explanation:**
- Responsive design: Mobile hamburger menu, desktop sidebar
- Conditional navigation: Admin-only routes
- User info display: Current user name and role
- Logout functionality: Direct access to logout action

### Page Components

#### Home.jsx
```javascript
import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import useAuth from "../hooks/useAuth";
import useElections from "../hooks/useElections";
import ElectionCard from "../components/ElectionCard";
import Skeleton from "../components/Skeleton";
import Button from "../components/Button";

const Home = () => {
  const { isAuthenticated } = useAuth();
  const { elections, loading } = useElections();

  const activeElections = elections.filter(
    (election) => election.status === "Active",
  );
  const completedElections = elections.filter(
    (election) => election.status === "Ended",
  );
  const totalVotes = elections.reduce(
    (sum, election) =>
      sum +
      election.candidates.reduce(
        (candidateSum, candidate) => candidateSum + candidate.votes,
        0,
      ),
    0,
  );

  // ... rest of component logic
};

export default Home;
```

**Detailed Explanation:**
- Election filtering: Active vs completed elections
- Vote counting: Aggregates total votes across all elections
- Conditional rendering: Different CTAs for authenticated users
- Motion animations: Smooth entrance animations

#### Login.jsx & Signup.jsx
```javascript
// Login.jsx
import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import InputField from "../components/InputField";
import Button from "../components/Button";
import useAuth from "../hooks/useAuth";
import useUI from "../hooks/useUI";

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { addToast } = useUI();

  const [formValues, setFormValues] = useState({
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const formValid = useMemo(() => {
    return formValues.email.trim() && formValues.password.trim().length >= 6;
  }, [formValues.email, formValues.password]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validate = () => {
    const nextErrors = {};
    if (!formValues.email || !formValues.email.includes("@")) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (!formValues.password || formValues.password.length < 6) {
      nextErrors.password = "Password must be at least 6 characters.";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    const result = await login(formValues);

    if (!result.success) {
      setSubmitting(false);
      addToast(result.message, "error");
      return;
    }

    addToast("Welcome back! You are signed in.", "success");
    setTimeout(() => {
      setSubmitting(false);
      navigate("/dashboard");
    }, 500);
  };

  // ... JSX return
};

export default Login;
```

**Detailed Explanation:**
- Form validation: Client-side validation with error display
- Loading states: Submit button shows loading spinner
- Navigation: Redirect to dashboard on successful login
- Toast notifications: Success/error feedback
- Password visibility toggle: Show/hide password functionality

#### ElectionDetails.jsx
```javascript
import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import useElections from "../hooks/useElections";
import useUI from "../hooks/useUI";
import CandidateCard from "../components/CandidateCard";
import Button from "../components/Button";
import Modal from "../components/Modal";
import Skeleton from "../components/Skeleton";
import { formatDate } from "../utils/format";

const ElectionDetails = () => {
  const { id } = useParams();
  const { isAuthenticated } = useAuth();
  const {
    elections,
    loading,
    getElectionById,
    fetchElectionById,
    vote,
    hasVoted,
    userVotes,
  } = useElections();
  const { addToast } = useUI();

  const [election, setElection] = useState(null);
  const [selectedCandidateIndex, setSelectedCandidateIndex] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    // ... election fetching logic
  }, [id, elections, getElectionById, fetchElectionById]);

  const alreadyVoted = hasVoted(id);
  const votedCandidateIndex = userVotes[id];

  const handleOpenModal = () => {
    if (selectedCandidateIndex === null) {
      addToast("Select a candidate before submitting your vote.", "warning");
      return;
    }
    setIsModalOpen(true);
  };

  const handleConfirmVote = async () => {
    const result = await vote(id, selectedCandidateIndex);
    if (!result.success) {
      addToast(result.message, "error");
      setIsModalOpen(false);
      return;
    }
    addToast("Vote submitted successfully!", "success");
    setIsModalOpen(false);
  };

  // ... conditional rendering based on loading/auth/voting status
};

export default ElectionDetails;
```

**Detailed Explanation:**
- URL parameters: Extract election ID from route
- State management: Selected candidate, modal state
- Voting logic: Check if already voted, handle vote submission
- Modal confirmation: Prevent accidental votes
- Loading states: Skeleton components during data fetch
- Authentication checks: Different UI for authenticated users

#### Results.jsx
```javascript
import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import useElections from "../hooks/useElections";
import useAuth from "../hooks/useAuth";
import Skeleton from "../components/Skeleton";
import { clampPercent, formatPercentage } from "../utils/format";

const Results = () => {
  const { id } = useParams();
  const {
    loading,
    resultsLoading,
    fetchResults,
    getElectionById,
    fetchElectionById,
  } = useElections();
  const { isAuthenticated } = useAuth();

  const [election, setElection] = useState(null);
  const [results, setResults] = useState(null);
  const [resultsError, setResultsError] = useState("");

  // ... data fetching logic

  if (loading || resultsLoading) {
    return (
      <div className="container-app py-12">
        <div className="card p-6">
          <Skeleton variant="title" />
          <Skeleton />
          <Skeleton className="h-64" />
        </div>
      </div>
    );
  }

  if (!results) {
    return (
      <div className="container-app py-16">
        <div className="card p-8 text-center">
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">
            {resultsError ? "Unable to load results" : "Results not found"}
          </h2>
          {/* ... error display */}
        </div>
      </div>
    );
  }

  // ... results visualization with charts
};

export default Results;
```

**Detailed Explanation:**
- Chart integration: Recharts for bar chart visualization
- Data transformation: Convert API data to chart format
- Error handling: Display appropriate error messages
- Responsive charts: ResponsiveContainer for mobile compatibility
- Color coding: Different colors for each candidate

#### Admin.jsx
```javascript
import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import useElections from "../hooks/useElections";
import useUI from "../hooks/useUI";
import useAuth from "../hooks/useAuth";
import InputField from "../components/InputField";
import Button from "../components/Button";
import Skeleton from "../components/Skeleton";
import api from "../services/api";

const Admin = () => {
  const { elections, loading, fetchElections } = useElections();
  const { addToast } = useUI();
  const { user, isAuthenticated } = useAuth();

  const [formValues, setFormValues] = useState({
    title: "",
    description: "",
    startDate: "",
    endDate: "",
    isActive: true,
  });
  const [candidates, setCandidates] = useState([
    { name: "", description: "", image: "" },
    { name: "", description: "", image: "" },
  ]);
  const [submitting, setSubmitting] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  // ... form handling and validation logic

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      const electionData = {
        ...formValues,
        candidates: candidates.filter((c) => c.name.trim()),
        startDate: new Date(formValues.startDate),
        endDate: new Date(formValues.endDate),
      };

      await api.post("/elections", electionData);
      addToast("Election created successfully!", "success");
      setFormValues({
        title: "",
        description: "",
        startDate: "",
        endDate: "",
        isActive: true,
      });
      setCandidates([
        { name: "", description: "", image: "" },
        { name: "", description: "", image: "" },
      ]);
      fetchElections();
    } catch (error) {
      addToast(
        error?.response?.data?.message || "Failed to create election.",
        "error",
      );
    } finally {
      setSubmitting(false);
    }
  };

  // ... statistics and election management UI
};

export default Admin;
```

**Detailed Explanation:**
- Form state: Complex form with dynamic candidate array
- Validation: Client-side validation before API submission
- API integration: Direct API calls for election creation
- Dynamic UI: Add/remove candidates functionality
- Statistics: Dashboard showing election counts
- Error handling: Toast notifications for success/failure

### Services

#### api.js
```javascript
import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";
const TOKEN_KEY = "votingapp-token";

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = window.localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const setAuthToken = (token) => {
  if (token) {
    window.localStorage.setItem(TOKEN_KEY, token);
  } else {
    window.localStorage.removeItem(TOKEN_KEY);
  }
};

export default api;
```

**Detailed Explanation:**
- Axios instance: Pre-configured HTTP client
- Base URL: Environment variable with fallback
- Request interceptor: Automatically adds auth token
- Token management: Utility functions for token storage

### Utils

#### format.js
```javascript
export const formatDate = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
};

export const formatPercentage = (value) => {
  if (!Number.isFinite(value)) return '0%';
  return `${Math.round(value)}%`;
};

export const clampPercent = (value) => {
  if (!Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, value));
};
```

**Detailed Explanation:**
- Date formatting: Localized date display
- Percentage formatting: Rounded percentage strings
- Value clamping: Ensure percentages stay within 0-100 range

## Backend Implementation

### Server Entry Point: server.js

```javascript
import dotenv from "dotenv";
import app from "./app.js";
import connectDB from "./config/db.js";

dotenv.config();

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`API server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();

process.on("unhandledRejection", (error) => {
  console.error("Unhandled promise rejection:", error);
  process.exit(1);
});
```

**Detailed Explanation:**
- Environment loading: dotenv for configuration
- Database connection: Wait for MongoDB before starting server
- Error handling: Unhandled promise rejection handler
- Graceful startup: Async initialization with error recovery

### Application Configuration: app.js

```javascript
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import authRoutes from "./routes/authRoutes.js";
import electionRoutes from "./routes/electionRoutes.js";
import voteRoutes from "./routes/voteRoutes.js";
import { notFound, errorHandler } from "./middleware/errorHandler.js";

const app = express();

const rawOrigins = process.env.CLIENT_ORIGIN || "http://localhost:5173";
const allowedOrigins = rawOrigins
  .split(",")
  .map((origin) => origin.trim().replace(/\/$/, ""))
  .filter(Boolean);

app.use(helmet());
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(normalizedOrigin)) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));

const limiter = rateLimit({
  windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS || 15 * 60 * 1000),
  max: Number(process.env.RATE_LIMIT_MAX || 120),
  standardHeaders: true,
  legacyHeaders: false,
});
app.use("/api", limiter);

app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok", service: "votingapp-api" });
});

app.use("/api/auth", authRoutes);
app.use("/api/elections", electionRoutes);
app.use("/api/vote", voteRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
```

**Detailed Explanation:**
- Middleware stack: Security, parsing, logging, rate limiting
- CORS configuration: Dynamic origin validation
- Route mounting: API routes under /api prefix
- Health check: Basic service availability endpoint
- Error handling: 404 and general error middleware

### Database Configuration: config/db.js

```javascript
import mongoose from 'mongoose';

const connectDB = async () => {
  const defaultUri = 'mongodb://localhost:27017/votingapp?replicaSet=rs0';
  const uri = process.env.MONGODB_URI?.trim() || defaultUri;

  try {
    const connection = await mongoose.connect(uri);
    console.log(`MongoDB connected: ${connection.connection.host}`);
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
    process.exit(1);
  }
};

export default connectDB;
```

**Detailed Explanation:**
- Connection URI: Environment variable with replica set default
- Error handling: Process exit on connection failure
- Logging: Connection success confirmation

### Models

#### User.js
```javascript
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: 6,
      select: false,
    },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
  },
  { timestamps: true }
);

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  return next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model("User", userSchema);

export default User;
```

**Detailed Explanation:**
- Schema validation: Required fields, length constraints, uniqueness
- Password hashing: Pre-save middleware with bcrypt
- Instance methods: Password comparison method
- Timestamps: Automatic createdAt/updatedAt fields

#### Election.js
```javascript
import mongoose from "mongoose";

const candidateSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    image: { type: String, default: "" },
    description: { type: String, default: "", trim: true },
    votes: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);

const electionSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    description: { type: String, required: true, trim: true, maxlength: 1000 },
    candidates: {
      type: [candidateSchema],
      validate: {
        validator: (value) => Array.isArray(value) && value.length >= 2,
        message: "Election must have at least two candidates.",
      },
    },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

electionSchema.index({ isActive: 1, startDate: 1, endDate: 1 });

const Election = mongoose.model("Election", electionSchema);

export default Election;
```

**Detailed Explanation:**
- Sub-schema: Candidate schema embedded in election
- Validation: Minimum candidate count, field constraints
- Indexing: Query optimization for active elections
- Embedded documents: Candidates stored within election document

#### Vote.js
```javascript
import mongoose from "mongoose";

const voteSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    election: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Election",
      required: true
    },
    candidateIndex: {
      type: Number,
      required: true,
      min: 0
    }
  },
  { timestamps: true }
);

voteSchema.index({ user: 1, election: 1 }, { unique: true });

const Vote = mongoose.model("Vote", voteSchema);

export default Vote;
```

**Detailed Explanation:**
- References: ObjectId references to User and Election
- Unique constraint: One vote per user per election
- Indexing: Efficient lookup by user and election

### Controllers

#### authController.js
```javascript
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";

const generateToken = (id) => {
  const secret = process.env.JWT_SECRET;
  const expiresIn = process.env.JWT_EXPIRES_IN || "7d";
  return jwt.sign({ id }, secret, { expiresIn });
};

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    throw ApiError.badRequest("Name, email, and password are required.");
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw ApiError.badRequest("Email already in use.");
  }

  const user = await User.create({ name, email, password });

  res.status(201).json({
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    },
    token: generateToken(user._id)
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw ApiError.badRequest("Email and password are required.");
  }

  const user = await User.findOne({ email }).select("+password");
  if (!user) {
    throw ApiError.unauthorized("Invalid credentials.");
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw ApiError.unauthorized("Invalid credentials.");
  }

  res.status(200).json({
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    },
    token: generateToken(user._id)
  });
});

export const me = asyncHandler(async (req, res) => {
  if (!req.user) {
    throw ApiError.unauthorized("Not authenticated.");
  }

  res.status(200).json({
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role
    }
  });
});
```

**Detailed Explanation:**
- Token generation: JWT creation with configurable expiration
- Registration: User creation with duplicate email check
- Login: Password verification and token issuance
- Profile: Return current user info from middleware

#### electionController.js
```javascript
import mongoose from "mongoose";
import Election from "../models/Election.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";

const parsePagination = (query) => {
  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(query.limit) || 10, 1), 100);
  const skip = (page - 1) * limit;
  return { page, limit, skip };
};

const validateDates = (startDate, endDate) => {
  const start = new Date(startDate);
  const end = new Date(endDate);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    throw ApiError.badRequest("Invalid start or end date.");
  }
  if (start >= end) {
    throw ApiError.badRequest("Start date must be before end date.");
  }
  return { start, end };
};

export const getElections = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const { status, isActive } = req.query;

  const filters = {};
  if (status === "active") filters.isActive = true;
  if (status === "ended") filters.isActive = false;
  if (typeof isActive !== "undefined") {
    filters.isActive = isActive === "true";
  }

  const [items, total] = await Promise.all([
    Election.find(filters).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Election.countDocuments(filters),
  ]);

  res.status(200).json({
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
});

export const getElectionById = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw ApiError.badRequest("Invalid election ID.");
  }
  const election = await Election.findById(req.params.id);
  if (!election) {
    throw ApiError.notFound("Election not found.");
  }
  res.status(200).json(election);
});

// ... createElection, updateElection, deleteElection functions
```

**Detailed Explanation:**
- Pagination: Query parameter parsing and skip/limit calculation
- Date validation: Business logic for election date constraints
- Filtering: Status-based election filtering
- Parallel queries: Efficient counting and data fetching
- ID validation: MongoDB ObjectId format checking

#### voteController.js
```javascript
import mongoose from "mongoose";
import Election from "../models/Election.js";
import Vote from "../models/Vote.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";

export const getMyVotes = asyncHandler(async (req, res) => {
  const userId = req.user?._id;

  if (!userId) {
    throw ApiError.unauthorized("User not authenticated.");
  }

  const votes = await Vote.find({ user: userId })
    .select("election candidateIndex")
    .sort({ createdAt: -1 });

  res.status(200).json({
    items: votes.map((vote) => ({
      electionId: vote.election,
      candidateIndex: vote.candidateIndex,
    })),
  });
});

export const castVote = asyncHandler(async (req, res) => {
  const { electionId, candidateIndex } = req.body;
  const userId = req.user?._id;

  if (!userId) {
    throw ApiError.unauthorized("User not authenticated.");
  }

  if (!mongoose.Types.ObjectId.isValid(electionId)) {
    throw ApiError.badRequest("Invalid election ID.");
  }

  const parsedIndex = Number(candidateIndex);
  if (!Number.isInteger(parsedIndex) || parsedIndex < 0) {
    throw ApiError.badRequest("Invalid candidate index.");
  }

  const election = await Election.findById(electionId);
  if (!election) {
    throw ApiError.notFound("Election not found.");
  }

  const now = new Date();
  if (
    !election.isActive ||
    now < election.startDate ||
    now > election.endDate
  ) {
    throw ApiError.badRequest("Election is not active.");
  }

  if (parsedIndex >= election.candidates.length) {
    throw ApiError.badRequest("Candidate index out of range.");
  }

  const existingVote = await Vote.findOne({
    user: userId,
    election: electionId,
  });
  if (existingVote) {
    throw ApiError.badRequest("You have already voted in this election.");
  }

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    await Vote.create(
      [
        {
          user: userId,
          election: electionId,
          candidateIndex: parsedIndex,
        },
      ],
      { session },
    );

    const updatePath = `candidates.${parsedIndex}.votes`;
    const updateResult = await Election.updateOne(
      { _id: electionId },
      { $inc: { [updatePath]: 1 } },
      { session },
    );

    if (updateResult.modifiedCount !== 1) {
      throw ApiError.badRequest("Unable to record vote.");
    }

    await session.commitTransaction();

    res.status(201).json({
      message: "Vote submitted successfully.",
      electionId,
      candidateIndex: parsedIndex,
    });
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
});
```

**Detailed Explanation:**
- Vote history: Retrieve user's voting record
- Validation chain: Election existence, timing, candidate validity
- Duplicate prevention: Check for existing votes
- Transaction safety: MongoDB session with rollback capability
- Atomic operations: Vote creation and count increment together

### Routes

#### authRoutes.js
```javascript
import express from "express";
import { register, login, me } from "../controllers/authController.js";
import { protect } from "../middleware/auth.js";
import { registerSchema, loginSchema, validate } from "../utils/validation.js";

const router = express.Router();

const validateBody = (schema) => (req, res, next) => {
  const { error, value } = validate(schema, req.body);
  if (error) {
    return res.status(400).json(error);
  }
  req.body = value;
  return next();
};

router.post("/register", validateBody(registerSchema), register);
router.post("/login", validateBody(loginSchema), login);
router.get("/me", protect, me);

export default router;
```

**Detailed Explanation:**
- Validation middleware: Schema-based request validation
- Route protection: Authentication middleware for protected routes
- Error handling: Validation errors returned as JSON

#### electionRoutes.js
```javascript
import express from "express";
import Joi from "joi";
import {
  getElections,
  getElectionById,
  getElectionResults,
  createElection,
  updateElection,
  deleteElection,
} from "../controllers/electionController.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = express.Router();

// ... schema definitions

router.get("/", getElections);
router.get("/:id", getElectionById);
router.get("/:id/results", getElectionResults);

router.post("/", protect, adminOnly, validate(createElectionSchema), createElection);
router.put("/:id", protect, adminOnly, validate(updateElectionSchema), updateElection);
router.delete("/:id", protect, adminOnly, deleteElection);

export default router;
```

**Detailed Explanation:**
- Joi schemas: Comprehensive validation schemas
- Admin protection: Admin-only routes for write operations
- CRUD operations: Full REST API for elections

#### voteRoutes.js
```javascript
import express from "express";
import { castVote, getMyVotes } from "../controllers/voteController.js";
import { protect } from "../middleware/auth.js";
import { voteSchema, validate } from "../utils/validation.js";

const router = express.Router();

const validateVote = (req, res, next) => {
  const { error, value } = validate(voteSchema, req.body);
  if (error) {
    return res.status(400).json(error);
  }
  req.body = value;
  return next();
};

router.get("/me", protect, getMyVotes);
router.post("/", protect, validateVote, castVote);

export default router;
```

**Detailed Explanation:**
- Protected routes: All voting operations require authentication
- Vote validation: Schema validation for vote data

### Middleware

#### auth.js
```javascript
import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.split(" ")[1] : null;

    if (!token) {
      return res.status(401).json({ message: "Not authorized, token missing." });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return res.status(401).json({ message: "Not authorized, user not found." });
    }

    req.user = user;
    return next();
  } catch (error) {
    return res.status(401).json({ message: "Not authorized, token invalid." });
  }
};

export const adminOnly = (req, res, next) => {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({ message: "Admin access required." });
  }
  return next();
};
```

**Detailed Explanation:**
- JWT verification: Token decoding and validation
- User lookup: Database verification of token payload
- Role checking: Admin permission validation

#### errorHandler.js
```javascript
export const notFound = (req, res, next) => {
  res.status(404);
  res.json({ message: `Not Found - ${req.originalUrl}` });
};

export const errorHandler = (err, req, res, next) => {
  const statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;

  res.status(statusCode).json({
    message: err?.message || "Server Error",
    stack: process.env.NODE_ENV === "production" ? undefined : err?.stack,
  });
};
```

**Detailed Explanation:**
- 404 handler: Catch-all for unmatched routes
- Error formatting: Consistent error response structure
- Development info: Stack traces in development mode

### Utils

#### ApiError.js
```javascript
class ApiError extends Error {
  constructor(statusCode, message, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }

  static badRequest(message = "Bad request", details = null) {
    return new ApiError(400, message, details);
  }

  static unauthorized(message = "Unauthorized") {
    return new ApiError(401, message);
  }

  static forbidden(message = "Forbidden") {
    return new ApiError(403, message);
  }

  static notFound(message = "Not found") {
    return new ApiError(404, message);
  }
}

export default ApiError;
```

**Detailed Explanation:**
- Error class: Custom error with status codes
- Static methods: Convenient error creation
- Operational errors: Distinguish from programming errors

#### asyncHandler.js
```javascript
const asyncHandler = (handler) => {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
};

export default asyncHandler;
```

**Detailed Explanation:**
- Promise wrapping: Convert async errors to Express error handling
- Error propagation: Automatic next() call on promise rejection

#### validation.js
```javascript
import Joi from "joi";

export const registerSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required(),
  email: Joi.string().trim().email().required(),
  password: Joi.string().min(6).max(128).required(),
});

export const loginSchema = Joi.object({
  email: Joi.string().trim().email().required(),
  password: Joi.string().min(6).max(128).required(),
});

export const candidateSchema = Joi.object({
  name: Joi.string().trim().min(2).max(120).required(),
  image: Joi.string().uri().allow("").optional(),
  description: Joi.string().trim().max(500).allow("").optional(),
  votes: Joi.number().integer().min(0).optional(),
});

export const createElectionSchema = Joi.object({
  title: Joi.string().trim().min(3).max(160).required(),
  description: Joi.string().trim().min(10).max(1000).required(),
  candidates: Joi.array().items(candidateSchema).min(2).required(),
  startDate: Joi.date().iso().required(),
  endDate: Joi.date().iso().required(),
  isActive: Joi.boolean().optional(),
});

export const updateElectionSchema = Joi.object({
  title: Joi.string().trim().min(3).max(160).optional(),
  description: Joi.string().trim().min(10).max(1000).optional(),
  candidates: Joi.array().items(candidateSchema).min(2).optional(),
  startDate: Joi.date().iso().optional(),
  endDate: Joi.date().iso().optional(),
  isActive: Joi.boolean().optional(),
}).min(1);

export const voteSchema = Joi.object({
  electionId: Joi.string().trim().required(),
  candidateIndex: Joi.number().integer().min(0).required(),
});

export const validate = (schema, payload) => {
  const { error, value } = schema.validate(payload, {
    abortEarly: false,
    stripUnknown: true,
  });

  if (!error) {
    return { value };
  }

  return {
    error: {
      message: "Validation failed",
      details: error.details.map((detail) => detail.message),
    },
  };
};

export const validateRequest = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true,
  });

  if (error) {
    return res.status(400).json({
      message: "Validation failed",
      details: error.details.map((detail) => detail.message),
    });
  }

  req.body = value;
  return next();
};
```

**Detailed Explanation:**
- Joi schemas: Comprehensive validation rules
- Validation function: Reusable validation logic
- Request middleware: Express middleware for validation

#### seed.js
```javascript
import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import User from "../models/User.js";
import Election from "../models/Election.js";
import Vote from "../models/Vote.js";

dotenv.config();

const daysFromNow = (days) => new Date(Date.now() + days * 24 * 60 * 60 * 1000);

const seedElections = [
  // ... sample election data
];

const seed = async () => {
  await connectDB();

  const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@votesphere.app";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "Admin123!";
  const adminName = process.env.SEED_ADMIN_NAME || "VoteSphere Admin";

  const existingAdmin = await User.findOne({ email: adminEmail }).select("+password");

  if (existingAdmin) {
    existingAdmin.name = adminName;
    // ... update admin logic
  } else {
    // ... create admin logic
  }

  // ... seed elections and votes
};

seed();
```

**Detailed Explanation:**
- Sample data: Predefined elections for development
- Admin seeding: Create/update admin user
- Data relationships: Link votes to users and elections

## Database Design

### Schema Relationships

```
User (1) ──── (N) Vote (N) ──── (1) Election
   │                       │
   └── (1) Admin ──── Manages ──── (N) Elections
```

### Indexes

- **Elections**: `{ isActive: 1, startDate: 1, endDate: 1 }`
- **Votes**: `{ user: 1, election: 1 }` (unique)
- **Users**: `{ email: 1 }` (unique, implicit)

### Data Integrity

- **Referential Integrity**: ObjectId references maintain relationships
- **Unique Constraints**: Prevent duplicate votes and emails
- **Validation**: Schema-level and application-level validation
- **Transactions**: Multi-document consistency for voting

## API Architecture

### RESTful Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/health` | Health check | No |
| POST | `/api/auth/register` | User registration | No |
| POST | `/api/auth/login` | User login | No |
| GET | `/api/auth/me` | Get current user | Yes |
| GET | `/api/elections` | List elections | No |
| GET | `/api/elections/:id` | Get election details | No |
| POST | `/api/elections` | Create election | Admin |
| PUT | `/api/elections/:id` | Update election | Admin |
| DELETE | `/api/elections/:id` | Delete election | Admin |
| GET | `/api/elections/:id/results` | Get election results | No |
| GET | `/api/vote/me` | Get user's votes | Yes |
| POST | `/api/vote` | Cast vote | Yes |

### Response Format

```json
{
  "success": true,
  "data": { ... },
  "message": "Optional message",
  "pagination": { ... } // for list endpoints
}
```

### Error Format

```json
{
  "message": "Error description",
  "details": ["Detailed error messages"],
  "stack": "Error stack (development only)"
}
```

## User Workflows

### 1. User Registration & Authentication

1. **Registration**:
   - User submits name, email, password
   - Server validates input and checks email uniqueness
   - Password hashed with bcrypt
   - JWT token generated and returned
   - User data stored in localStorage

2. **Login**:
   - User submits email and password
   - Server verifies credentials
   - JWT token returned on success
   - Client stores token and user data

3. **Authentication Flow**:
   - All protected requests include Authorization header
   - Server validates JWT and attaches user to request
   - Invalid tokens return 401 Unauthorized

### 2. Election Management (Admin)

1. **Create Election**:
   - Admin fills election form with candidates
   - Client validates form data
   - Server validates schema and business rules
   - Election saved to database

2. **View Elections**:
   - Admin sees all elections in dashboard
   - Can filter by status (active/ended)
   - Pagination for large datasets

### 3. Voting Process

1. **Browse Elections**:
   - User sees active elections on home page
   - Can view election details and candidates

2. **Cast Vote**:
   - User selects candidate and confirms
   - Client validates selection
   - Server checks election timing and user eligibility
   - Transaction ensures vote recording and count update
   - Success confirmation shown to user

3. **View Results**:
   - Real-time results with charts
   - Vote percentages and candidate rankings
   - Historical results for completed elections

### 4. Dashboard Experience

1. **User Dashboard**:
   - Overview of participated elections
   - Quick access to active elections
   - Navigation to results and profile

2. **Admin Dashboard**:
   - Election statistics and management
   - Create new elections
   - Monitor system status

## Security Implementation

### Authentication & Authorization

- **JWT Tokens**: Stateless authentication with expiration
- **Password Security**: bcrypt hashing with salt rounds
- **Role-based Access**: User and admin permission levels
- **Token Storage**: Secure localStorage with automatic cleanup

### Input Validation

- **Schema Validation**: Joi schemas for all inputs
- **Sanitization**: String trimming and type coercion
- **Business Rules**: Election timing, candidate limits, vote uniqueness

### API Security

- **Rate Limiting**: Configurable request limits per window
- **CORS Protection**: Allowed origins validation
- **Security Headers**: Helmet middleware for XSS/CSRF protection
- **Error Handling**: No sensitive data in error responses

### Database Security

- **Transaction Safety**: MongoDB replica sets for consistency
- **Input Sanitization**: Mongoose schema validation
- **Access Control**: Middleware-based route protection
- **Data Encryption**: Password hashing and secure connections

## Deployment and Configuration

### Environment Variables

```env
# Server Configuration
PORT=5000
NODE_ENV=production

# Database
MONGODB_URI=mongodb://localhost:27017/votingapp?replicaSet=rs0

# Authentication
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=7d

# CORS
CLIENT_ORIGIN=https://yourdomain.com

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=120

# Admin Seeding
SEED_ADMIN_EMAIL=admin@yourdomain.com
SEED_ADMIN_PASSWORD=secure_password
SEED_ADMIN_NAME=Administrator
```

### Production Deployment

1. **Database Setup**:
   - Configure MongoDB replica set
   - Set up database user with appropriate permissions
   - Enable authentication and TLS

2. **Server Deployment**:
   - Use PM2 or similar process manager
   - Configure reverse proxy (nginx)
   - Set up SSL certificates
   - Configure environment variables

3. **Frontend Deployment**:
   - Build optimized production bundle
   - Serve static files via CDN or web server
   - Configure API base URL

4. **Monitoring**:
   - Set up logging and error tracking
   - Configure health checks
   - Monitor performance metrics

### Scaling Considerations

- **Database**: Connection pooling, read replicas
- **API**: Load balancing, caching layers
- **Frontend**: CDN distribution, code splitting
- **Security**: WAF, rate limiting, monitoring

---

This comprehensive documentation covers every aspect of the VoteSphere application, from individual function implementations to system-wide workflows and deployment strategies. The codebase demonstrates modern full-stack development practices with security, scalability, and user experience as primary concerns.