# 🌾 AgriFlow SPA

A mobile-first digital platform for Indonesian farmer groups (Kelompok Tani) to manage organization operations, activities, finances, and government programs.

## 📋 Overview

AgriFlow is a Single Page Application (SPA) built with React + TypeScript that helps farmer groups digitalize their operations with an **offline-first** approach. The platform supports multiple user roles (farmers, group leaders, bendahara/treasurers) and provides features for:

- **Farm Management**: Track individual farm details, seasons, and crop information
- **Group Organization**: Manage members, group details, and leadership structure
- **Financial Management**: Track debt, payments, and group finances
- **Learning Hub**: Access crop-specific guides (rice, corn, chili, tomato) with best practices
- **Price Intelligence**: View price forecasts and market recommendations
- **Reporting**: Generate reports and export data for analysis
- **Quick Input**: Fast logging of farm activities and data

## 🛠 Tech Stack

- **Frontend Framework**: React 19.2 with TypeScript 6.0
- **Build Tool**: Vite 8.0
- **Routing**: React Router 7.14
- **UI Library**: Material-UI (MUI) 9.0
- **Styling**: Emotion (React + styled)
- **Animations**: Framer Motion
- **Offline Storage**: LocalForage
- **Linting**: ESLint with TypeScript support
- **Package Manager**: npm

## 🎯 Project Structure

```
src/
├── app/
│   ├── components/          # Reusable UI components
│   │   ├── BottomSheet.tsx
│   │   ├── ErrorBoundary.tsx
│   │   ├── ForecastChart.tsx
│   │   └── season/          # Season-related components
│   ├── layout/              # Layout components
│   │   ├── AppShell.tsx
│   │   └── PhoneFrame.tsx
│   ├── routes/              # Route configuration
│   ├── screens/             # Page components
│   │   ├── DashboardPage.tsx
│   │   ├── FarmsPage.tsx
│   │   ├── GroupPage.tsx
│   │   ├── LearnPage.tsx
│   │   └── ...
│   ├── state/               # State management and utilities
│   │   ├── AppState.tsx     # Global state provider
│   │   ├── mockData.ts      # Mock data for development
│   │   ├── transactions.ts
│   │   ├── debtUtils.ts
│   │   └── ...
│   └── theme/               # MUI theme configuration
├── assets/                  # Images and media
├── App.tsx
├── main.tsx
└── index.css
```

## 📦 Key Features

### 1. **Authentication & User Roles**
- Role-based access control (Farmer, Group Leader, Treasurer, etc.)
- Protected routes requiring authentication

### 2. **Farm Management**
- Farm details page with location and crop information
- Seasonal tracking with transactions
- Visual farm status and statistics

### 3. **Group Operations**
- Member management with member details
- Group information and leadership
- Group-level statistics and summaries

### 4. **Financial Tracking**
- Debt management system
- Payment tracking and history
- Financial reports

### 5. **Educational Content**
- Crop-specific guides (Padi, Jagung, Cabai, Tomat)
- Learning progress tracking
- Recommendations based on crop type

### 6. **Market Intelligence**
- Price forecasts with charts
- Historical price data
- Market recommendations

### 7. **Quick Input**
- Fast logging interface for common farm activities
- Template-based data entry

### 8. **Leader Dashboard**
- Overview for group leaders/administrators
- Member and group statistics
- System-wide insights

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Lint code
npm lint

# Preview production build
npm preview
```

The app will be available at `http://localhost:5173` with Vite HMR enabled for fast development.

## 📱 Application Architecture

### State Management
Global app state is managed through `AppStateProvider` in `src/app/state/AppState.tsx`, providing:
- User authentication state
- User role information
- Farm and group data
- UI state

### Code Splitting
Routes use lazy loading with React Suspense for optimized bundle size - screen modules are only loaded when needed.

### Offline-First Design
LocalForage is used for client-side storage, enabling the app to function without constant internet connectivity.

### Error Handling
`ErrorBoundary` component catches React errors and displays user-friendly error messages.

## 🎨 Design Principles

1. **Mobile-First**: Optimized for mobile devices (PhoneFrame layout)
2. **Offline-First**: Core functionality works without network
3. **Role-Based UI**: Different interfaces for different user types
4. **Performance**: Route-level code splitting and optimized components
5. **Accessibility**: Built with MUI for accessible UI components

## 📊 Data Flow

```
User Login → Authentication → Role-Based Route Selection
                                    ↓
                            AppStateProvider
                                    ↓
        ┌───────────────────────────┼────────────────────┐
        ↓                            ↓                    ↓
   Farm Data              Group Data           Financial Data
        ↓                            ↓                    ↓
   Farm Pages          Group Pages/Dashboard    Reports/Debt
```

## 🔧 Development Notes

- All TypeScript files use strict type checking
- ESLint configured for React + TypeScript best practices
- Component-based architecture promotes reusability
- Mock data stored in `src/app/state/mockData.ts`
- Utilities for specific domains (debt, seasons, groups) in state folder

## 📄 Documentation

See `docs/kelompok-tani-digitalisasi-plan.md` for detailed feature planning and digitalization roadmap for farmer groups.

## 🤝 Contributing

When adding new features:
1. Create new screen components in `src/app/screens/`
2. Add routes to `src/app/routes/AppRoutes.tsx`
3. Use state management via `AppStateProvider`
4. Follow TypeScript strict mode and ESLint rules
5. Implement responsive design for mobile-first approach

## 📝 License

This project is proprietary software for AgriFlow platform.
