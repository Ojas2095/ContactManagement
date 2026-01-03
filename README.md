# Contact Management System

A modern, full-stack contact management application built with Next.js 16, React 19, Supabase, and PostgreSQL. Manage your personal contacts efficiently with a beautiful, glassmorphic interface featuring real-time updates, authentication, and comprehensive CRUD operations.

![Contact Management System](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)
![React](https://img.shields.io/badge/React-19.2-61DAFB?style=for-the-badge&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript)
![Supabase](https://img.shields.io/badge/Supabase-Auth%20%26%20DB-3ECF8E?style=for-the-badge&logo=supabase)

## Features

### Core Functionality
- **Contact Management**: Create, read, update, and delete contacts with ease
- **User Authentication**: Secure email/password authentication powered by Supabase Auth
- **Personal Dashboard**: View and manage your personal contacts with statistics
- **Real-time Updates**: Instant UI updates after adding, editing, or deleting contacts
- **Search & Filter**: Quickly find contacts with built-in search functionality
- **Responsive Design**: Beautiful UI that works seamlessly on desktop, tablet, and mobile

### UI/UX Features
- **Glassmorphic Design**: Modern, translucent glass-effect components with backdrop blur
- **Smooth Animations**: Framer Motion powered transitions and micro-interactions
- **Dark Mode**: Built-in dark theme with custom color palette
- **Loading States**: Skeleton loaders and spinners for better user experience
- **Form Validation**: Comprehensive client-side validation using Zod and React Hook Form
- **Toast Notifications**: User-friendly feedback for all actions

### Security & Data
- **Row Level Security (RLS)**: Supabase RLS policies ensure users only access their own data
- **Protected Routes**: Authentication middleware protects dashboard and user-specific pages
- **Secure Sessions**: HTTP-only cookies for session management
- **SQL Injection Prevention**: Parameterized queries throughout the application

## Tech Stack

### Frontend
- **Next.js 16**: React framework with App Router, Server Components, and Server Actions
- **React 19.2**: Latest React with concurrent features and improved performance
- **TypeScript**: Type-safe development with full IntelliSense support
- **Tailwind CSS v4**: Utility-first CSS with custom design tokens
- **Framer Motion**: Declarative animations and gesture-driven interactions
- **shadcn/ui**: High-quality, accessible component library built on Radix UI
- **React Hook Form**: Performant form handling with minimal re-renders
- **Zod**: TypeScript-first schema validation

### Backend & Database
- **Supabase**: Backend-as-a-Service providing:
  - PostgreSQL database
  - Authentication (email/password)
  - Row Level Security (RLS)
  - Real-time subscriptions
- **Next.js API Routes**: RESTful API endpoints for CRUD operations
- **Neon Database**: Serverless PostgreSQL (alternative/backup)

### DevOps & Tools
- **Vercel Analytics**: Performance monitoring and user insights
- **Lucide Icons**: Modern, customizable icon library
- **date-fns**: Lightweight date manipulation
- **clsx & tailwind-merge**: Efficient className management

## Project Structure

\`\`\`
├── app/
│   ├── api/
│   │   └── contacts/
│   │       ├── route.ts              # GET all contacts, POST new contact
│   │       ├── [id]/route.ts         # GET, PUT, DELETE single contact
│   │       └── stats/route.ts        # GET contact statistics
│   ├── auth/
│   │   ├── login/page.tsx            # Login page
│   │   ├── sign-up/page.tsx          # Sign-up page
│   │   └── callback/route.ts         # OAuth callback handler
│   ├── layout.tsx                    # Root layout with fonts and metadata
│   ├── page.tsx                      # Main dashboard with contact list
│   └── globals.css                   # Global styles and design tokens
├── components/
│   ├── contact-form.tsx              # Form for adding new contacts
│   ├── contact-list.tsx              # List view of all contacts
│   ├── contact-stats.tsx             # Statistics dashboard
│   ├── edit-contact-dialog.tsx       # Modal for editing contacts
│   └── ui/                           # shadcn/ui components
├── lib/
│   ├── supabase.ts                   # Supabase client configuration
│   └── utils.ts                      # Utility functions (cn, etc.)
├── hooks/
│   ├── use-mobile.tsx                # Mobile detection hook
│   └── use-toast.ts                  # Toast notification hook
├── scripts/
│   ├── 01_create_contacts_table.sql  # Initial database schema
│   └── 002-add-user-id-to-contacts.sql # Add user-specific data
└── middleware.ts                     # Auth middleware for protected routes
\`\`\`

## Database Schema

### Contacts Table
\`\`\`sql
contacts (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name            TEXT NOT NULL,
  email           TEXT NOT NULL,
  phone           TEXT NOT NULL,
  message         TEXT,
  user_id         UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at      TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
)
\`\`\`

### Row Level Security Policies
- Users can only view their own contacts
- Users can only insert contacts assigned to themselves
- Users can only update their own contacts
- Users can only delete their own contacts

## API Routes

### Contacts
- `GET /api/contacts` - Fetch all contacts for authenticated user
- `POST /api/contacts` - Create a new contact
- `GET /api/contacts/[id]` - Fetch a single contact by ID
- `PUT /api/contacts/[id]` - Update a contact by ID
- `DELETE /api/contacts/[id]` - Delete a contact by ID

### Statistics
- `GET /api/contacts/stats` - Get contact statistics (total, this month, this week, today)

## Workflow

### User Journey
1. **Sign Up/Login**: User creates an account or logs in with email/password
2. **Dashboard**: User is redirected to the main dashboard showing their contacts
3. **View Statistics**: Overview cards display contact counts (total, monthly, weekly, daily)
4. **Add Contact**: Click "Add Contact" to open the form, fill in details, and submit
5. **Edit Contact**: Click edit icon on any contact to update their information
6. **Delete Contact**: Click delete icon with confirmation to remove a contact
7. **Search**: Use the search bar to filter contacts by name, email, or phone
8. **Sign Out**: Securely log out from the settings menu

### Data Flow
1. **Client** (React Components) → User interacts with forms and buttons
2. **Client-Side Validation** (Zod/React Hook Form) → Validates input before submission
3. **API Routes** (Next.js Server) → Processes requests and communicates with database
4. **Supabase** (PostgreSQL) → Stores and retrieves data with RLS policies
5. **Response** → API returns data to client, UI updates with animations

## How to Run

### Prerequisites
- Node.js 18+ installed
- A Supabase account (free tier works)
- Git installed

### 1. Clone or Download the Project

#### Option A: Using shadcn CLI (Recommended)
\`\`\`bash
# Install the project with dependencies
npx shadcn@latest init
\`\`\`

#### Option B: Manual Installation
\`\`\`bash
# Clone the repository
git clone <your-repo-url>
cd contact-management-system

# Install dependencies
npm install
\`\`\`

### 2. Set Up Supabase

1. **Create a Supabase Project**:
   - Go to [supabase.com](https://supabase.com)
   - Click "New Project"
   - Fill in project details and create

2. **Get Your Credentials**:
   - Go to Project Settings → API
   - Copy the `URL` and `anon/public` key

3. **Run Database Scripts**:
   - In Supabase Dashboard, go to SQL Editor
   - Run the scripts in order:
     \`\`\`sql
     -- First, run scripts/01_create_contacts_table.sql
     -- Then, run scripts/002-add-user-id-to-contacts.sql
     \`\`\`

### 3. Configure Environment Variables

Create a `.env.local` file in the root directory:

\`\`\`env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# Optional: For email confirmation redirects during development
NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL=http://localhost:3000
\`\`\`

**Important**: Replace `your_supabase_project_url` and `your_supabase_anon_key` with your actual Supabase credentials.

### 4. Run the Development Server

\`\`\`bash
npm run dev
\`\`\`

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Create Your First Account

1. Navigate to the sign-up page
2. Enter your email and password
3. Confirm your email (check Supabase email settings)
4. Log in and start adding contacts

### 6. Build for Production

\`\`\`bash
# Create production build
npm run build

# Start production server
npm start
\`\`\`

### 7. Deploy to Vercel (Optional)

1. Push your code to GitHub
2. Import the project in [Vercel](https://vercel.com)
3. Add environment variables in Vercel dashboard
4. Deploy with one click

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL | Yes |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anonymous/public API key | Yes |
| `NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL` | Redirect URL for development (email confirmations) | No |

## Troubleshooting

### Common Issues

**Authentication not working**
- Ensure Supabase email confirmation is disabled in Auth settings (for development)
- Check that environment variables are correctly set
- Verify you're using the correct Supabase URL and anon key

**Database errors**
- Run all SQL scripts in the correct order
- Verify RLS policies are enabled
- Check that the `user_id` column exists in the contacts table

**Build errors**
- Clear `.next` folder: `rm -rf .next`
- Reinstall dependencies: `rm -rf node_modules && npm install`
- Check Node.js version (18+)

**Styling issues**
- Tailwind CSS v4 uses a new configuration format (in `globals.css`)
- Ensure `postcss` and `@tailwindcss/postcss` are installed

## Features Roadmap

- [ ] Settings page with profile management
- [ ] Export contacts to CSV/JSON
- [ ] Import contacts from file
- [ ] Contact groups/tags
- [ ] Advanced filtering and sorting
- [ ] Contact sharing between users
- [ ] Dark/light theme toggle
- [ ] Bulk operations (delete, edit multiple)
- [ ] Contact history/activity log
- [ ] Search with fuzzy matching

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is open source and available under the [MIT License](LICENSE).

## Support

If you encounter any issues or have questions:
- Open an issue on GitHub
- Check the [Next.js documentation](https://nextjs.org/docs)
- Visit [Supabase documentation](https://supabase.com/docs)

---

Built with ❤️ using Next.js, React, and Supabase
\`\`\`
