# Email Validator Pro

## Overview

Email Validator Pro is a full-stack web application that provides email validation services through both single email validation and bulk processing capabilities. The application features a modern React frontend with a Node.js/Express backend, offering real-time email verification with detailed analysis including syntax validation, domain verification, disposable email detection, and deliverability assessment.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **UI Framework**: Radix UI components with shadcn/ui design system
- **Styling**: Tailwind CSS with CSS variables for theming
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation

The frontend follows a component-based architecture with clear separation between UI components, pages, and business logic. The application uses a custom design system built on top of Radix UI primitives, ensuring accessibility and consistent user experience.

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API with JSON responses
- **File Uploads**: Multer middleware for handling bulk email file uploads
- **Error Handling**: Centralized error handling with structured error responses
- **Development**: Hot reloading with Vite middleware integration

The backend implements a clean separation of concerns with dedicated route handlers, storage abstraction, and business logic for email validation algorithms.

### Data Storage Solutions
- **Production Database**: PostgreSQL with Drizzle ORM
- **Development Storage**: In-memory storage implementation with the same interface
- **Schema Management**: Drizzle Kit for database migrations and schema management
- **Database Connection**: Neon serverless PostgreSQL for cloud deployment

The application uses a storage abstraction pattern that allows switching between in-memory storage for development and PostgreSQL for production without changing business logic.

### Authentication and Authorization
Currently, the application does not implement authentication or authorization mechanisms. All API endpoints are publicly accessible, making it suitable for demonstration purposes or internal tools.

### External Dependencies
- **Database**: Neon serverless PostgreSQL for production data persistence
- **Email Validation**: Custom implementation using DNS resolution and domain verification
- **UI Components**: Radix UI primitives for accessible component foundations
- **File Processing**: Browser-based CSV parsing for bulk email validation
- **Deployment**: Designed for Replit hosting with development-specific tooling

The email validation logic is implemented internally rather than relying on external email validation services, providing full control over validation criteria and cost management.