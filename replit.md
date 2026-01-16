# Zola Real Estate Rwanda - replit.md

## Overview

Zola Real Estate Consultancy Rwanda LTD is a professional real estate website built for a women-owned industrial and commercial property advisory firm in Rwanda. The platform serves local and foreign investors, diaspora clients, and developers seeking property acquisition support, legal due diligence, and investment guidance.

The application is a full-stack TypeScript project with a React frontend and Express backend, using PostgreSQL for data persistence. It features property listings, contact forms, blog posts, and Replit Auth integration for user authentication.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state
- **Styling**: Tailwind CSS with custom design system (Navy Blue primary, Burnt Orange accent)
- **UI Components**: shadcn/ui component library (Radix UI primitives)
- **Forms**: React Hook Form with Zod validation
- **Build Tool**: Vite with path aliases (@/, @shared/, @assets/)

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **API Design**: REST API with typed routes defined in shared/routes.ts
- **Authentication**: Replit Auth integration (OpenID Connect via Passport.js)
- **Session Storage**: PostgreSQL-backed sessions using connect-pg-simple

### Data Layer
- **Database**: PostgreSQL
- **ORM**: Drizzle ORM with drizzle-zod for schema validation
- **Schema Location**: shared/schema.ts (listings, contacts, posts, users tables)
- **Migrations**: Drizzle Kit with push command (db:push)

### Project Structure
```
├── client/           # React frontend
│   └── src/
│       ├── components/  # UI components (layout, ui from shadcn)
│       ├── hooks/       # Custom React hooks (use-listings, use-auth, etc.)
│       ├── pages/       # Route components (Home, Listings, Contact)
│       └── lib/         # Utilities (queryClient, utils)
├── server/           # Express backend
│   ├── routes.ts     # API route handlers
│   ├── storage.ts    # Database operations interface
│   └── replit_integrations/auth/  # Replit Auth setup
├── shared/           # Shared code between client/server
│   ├── schema.ts     # Drizzle database schema
│   ├── routes.ts     # API route definitions with Zod schemas
│   └── models/auth.ts  # Auth-related schema (sessions, users)
└── attached_assets/  # Static assets and project requirements
```

### Key Design Patterns
- **Shared Types**: Route definitions and schemas in shared/ ensure type safety across client/server
- **Storage Interface**: IStorage pattern in server/storage.ts abstracts database operations
- **Query Hooks**: Custom hooks wrap React Query for each data entity (listings, contacts, posts)

## External Dependencies

### Database
- **PostgreSQL**: Primary data store (required via DATABASE_URL environment variable)
- **connect-pg-simple**: Session storage in PostgreSQL

### Authentication
- **Replit Auth**: OpenID Connect provider for user authentication
- **Passport.js**: Authentication middleware with OpenID Connect strategy
- Required secrets: REPL_ID, SESSION_SECRET, ISSUER_URL (defaults to Replit OIDC)

### Frontend Libraries
- **@tanstack/react-query**: Server state management
- **@radix-ui/***: Accessible UI primitives (dialog, dropdown, tabs, etc.)
- **react-hook-form**: Form handling with @hookform/resolvers for Zod
- **wouter**: Lightweight routing
- **embla-carousel-react**: Carousel component
- **recharts**: Charting library for admin dashboard

### Development Tools
- **Vite**: Development server and build tool
- **@replit/vite-plugin-runtime-error-modal**: Error overlay for development
- **drizzle-kit**: Database migration and push tools
- **esbuild**: Server bundling for production

### Environment Variables Required
- `DATABASE_URL`: PostgreSQL connection string
- `SESSION_SECRET`: Secret for session signing
- `REPL_ID`: Replit project identifier (auto-provided in Replit)