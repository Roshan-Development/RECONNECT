# Reconnect - Mentorship Platform

A professional mentorship platform connecting mentees with experienced mentors for 1:1 sessions.

## Features

### For Mentees
- Browse verified mentors by skills and expertise
- View mentor profiles with ratings and reviews
- Book 1:1 mentorship sessions
- Manage upcoming and past sessions
- Submit feedback and ratings after sessions

### For Mentors
- Set availability slots for booking
- Manage upcoming and past sessions
- Receive and view feedback
- Track ratings and reviews
- Admin-verified approval process

### For Admins
- Review and approve/reject mentor applications
- View platform statistics
- Monitor all bookings and feedback
- Manage platform oversight

## Setup Instructions

### Prerequisites
- Node.js (v18 or higher)
- Backend API running at `http://localhost:5087` (see your .NET backend)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file (optional, defaults to localhost:5087):
```bash
cp .env.example .env
```

3. Start the development server:
```bash
npm run dev
```

The app will be available at `http://localhost:8080`

## Default Credentials

**Admin Account:**
- Email: `admin@mentorconnect.test`
- Password: `Admin@123`

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite
- **Styling:** Tailwind CSS, shadcn/ui components
- **Routing:** React Router v6
- **State Management:** React Context API
- **HTTP Client:** Native Fetch API
- **Backend:** .NET 8 ASP.NET Core (separate repository)

## Project Structure

```
src/
├── components/         # Reusable UI components
│   ├── ui/            # shadcn/ui components
│   ├── DashboardLayout.tsx
│   ├── ProtectedRoute.tsx
│   └── LoadingSpinner.tsx
├── contexts/          # React contexts
│   └── AuthContext.tsx
├── lib/               # Utility functions
│   ├── api.ts         # API client
│   └── utils.ts
├── pages/             # Page components
│   ├── mentee/        # Mentee pages
│   ├── mentor/        # Mentor pages
│   └── admin/         # Admin pages
├── types/             # TypeScript types
└── App.tsx            # Main app with routing
```

## API Configuration

The app connects to a backend API. Update the base URL in `.env`:

```
VITE_API_BASE_URL=http://localhost:5087/api
```

Or change it directly in `src/lib/api.ts`.

## Key Features

### Design System
- Clean black & white aesthetic with subtle accent color
- Professional minimal design
- Fully responsive (mobile & desktop)
- Semantic color tokens in `src/index.css`

### Authentication
- JWT-based authentication
- Role-based access control (Mentee, Mentor, Admin)
- Protected routes
- Auto-redirect on token expiration

### User Flows

**Mentee Journey:**
1. Sign up with profile information
2. Browse verified mentors
3. View mentor details and availability
4. Book sessions
5. Join sessions via meeting link
6. Submit feedback after completion

**Mentor Journey:**
1. Apply as mentor (pending approval)
2. Set availability slots
3. Receive bookings from mentees
4. Conduct sessions
5. View feedback and ratings

**Admin Journey:**
1. Review mentor applications
2. Approve or reject with feedback
3. Monitor platform activity
4. View statistics and metrics

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Deployment

Build the production bundle:

```bash
npm run build
```

The `dist/` folder can be deployed to any static hosting service (Vercel, Netlify, etc.).

## License

This project is part of a mentorship platform demonstration.
