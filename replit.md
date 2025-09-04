# Overview

This is a URL shortening service (similar to bit.ly) built with a modern full-stack architecture. The application allows users to create short URLs from long ones, track click analytics, and manage their links through a dashboard interface. It features a React frontend with shadcn/ui components, an Express.js backend with PostgreSQL database integration via Drizzle ORM, and comprehensive analytics capabilities.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Library**: shadcn/ui components built on top of Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens and CSS variables
- **Routing**: Wouter for client-side routing with dedicated routes for dashboard and URL redirection
- **State Management**: TanStack Query (React Query) for server state management
- **Form Handling**: React Hook Form with Zod validation for type-safe form schemas

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful endpoints for URL operations and analytics
- **Storage Abstraction**: Interface-based storage layer with in-memory implementation (designed for future database integration)
- **Middleware**: Custom logging middleware for request tracking and debugging
- **Development**: Hot reload with Vite integration for seamless development experience

## Database Design
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema**: Two main tables - `urls` for link data and `clicks` for analytics tracking
- **Features**: UUID primary keys, automatic timestamps, expiration handling, and click counting
- **Validation**: Zod schemas for runtime type checking and API validation

## Key Features
- **URL Shortening**: Custom or auto-generated short codes with collision detection
- **Analytics Tracking**: Click counting, user agent detection, and referrer tracking
- **Expiration Management**: Configurable URL validity periods with automatic cleanup
- **Dashboard Interface**: Comprehensive admin panel for link management and analytics visualization
- **Responsive Design**: Mobile-first approach with adaptive layouts

## External Dependencies

- **Database**: PostgreSQL with Neon serverless database provider
- **UI Components**: Extensive use of Radix UI primitives for accessibility
- **Styling**: Tailwind CSS for utility-first styling approach
- **Development Tools**: ESBuild for production builds, tsx for development server
- **Session Management**: PostgreSQL-based session storage with connect-pg-simple
- **Analytics**: Built-in click tracking and analytics without external services