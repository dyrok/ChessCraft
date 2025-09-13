# Modern Chess Application

## Overview

Modern Chess is a responsive, full-featured chess application built with React, TypeScript, and Express. The application provides a complete chess experience with drag-and-drop piece movement, comprehensive game analysis, move history, PGN import/export, and multiple viewing options. It features both 2D gameplay and 3D visualization capabilities using React Three Fiber, along with extensive UI components built on Radix UI primitives.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern development patterns
- **Build Tool**: Vite for fast development and optimized production builds
- **Styling**: Tailwind CSS with custom design system variables and dark mode support
- **UI Components**: Radix UI primitives for accessible, unstyled components with custom styling
- **3D Graphics**: React Three Fiber and Drei for 3D chess visualization and immersive experiences
- **State Management**: Zustand stores for chess game state, settings, and UI state management
- **Chess Logic**: Chess.js library for game rules, move validation, and position analysis
- **Animation**: CSS transitions with reduced motion support for accessibility

### Backend Architecture
- **Framework**: Express.js with TypeScript for API endpoints and static file serving
- **Architecture Pattern**: Simple REST API structure with modular route handling
- **Development Setup**: Vite middleware integration for seamless development experience
- **Storage Interface**: Abstracted storage layer with in-memory implementation for user data
- **Error Handling**: Centralized error handling middleware with proper HTTP status codes

### Data Storage Solutions
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Connection**: Neon Database serverless connection for cloud-based storage
- **Schema Management**: Drizzle migrations with shared schema definitions
- **Local Storage**: Browser localStorage for game settings and position persistence
- **Session Storage**: Temporary game state and user preferences

### Authentication and Authorization
- **User Schema**: Basic user table with username/password fields
- **Storage Interface**: Abstracted user management with CRUD operations
- **Session Management**: Cookie-based sessions with proper security headers
- **Access Control**: Route-based protection for authenticated endpoints

### Game Features Architecture
- **Chess Engine**: Chess.js integration for move validation and game logic
- **Drag and Drop**: Custom hook system for piece movement with touch support
- **Keyboard Navigation**: Full keyboard accessibility for piece selection and movement
- **Move History**: Complete game replay system with position restoration
- **PGN Support**: Import/export functionality for standard chess notation
- **Position Analysis**: Real-time game state evaluation and statistics
- **Settings System**: Persistent user preferences for board orientation and display options

## External Dependencies

### Core Chess Dependencies
- **chess.js**: Chess game logic, move validation, and position analysis
- **@neondatabase/serverless**: PostgreSQL database connection for cloud storage
- **drizzle-orm**: Type-safe database ORM with PostgreSQL support
- **drizzle-zod**: Schema validation integration

### Frontend UI Framework
- **@radix-ui/react-***: Complete suite of accessible UI primitives including dialogs, dropdowns, navigation, form controls, and layout components
- **@tanstack/react-query**: Server state management and caching
- **class-variance-authority**: Type-safe component variant management
- **tailwind-merge**: Utility for merging Tailwind CSS classes
- **sonner**: Toast notification system

### 3D Graphics and Visualization
- **@react-three/fiber**: React renderer for Three.js 3D graphics
- **@react-three/drei**: Helpful components and utilities for React Three Fiber
- **@react-three/postprocessing**: Post-processing effects for enhanced visuals
- **vite-plugin-glsl**: GLSL shader support for custom 3D effects

### Development and Build Tools
- **@vitejs/plugin-react**: React support for Vite build system
- **@replit/vite-plugin-runtime-error-modal**: Development error overlay
- **esbuild**: Fast JavaScript bundler for server-side code
- **tsx**: TypeScript execution for development server
- **@testing-library/react**: Component testing utilities
- **vitest**: Fast unit testing framework

### Font and Styling
- **@fontsource/inter**: Self-hosted Inter font family
- **autoprefixer**: CSS vendor prefix automation
- **postcss**: CSS processing and transformation