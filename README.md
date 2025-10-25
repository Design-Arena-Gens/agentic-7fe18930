# Notion Clone

A full-featured Notion-like clone built with Next.js 16, Supabase, and TipTap editor.

## Features

- **Authentication**: Sign up and sign in with email/password using Supabase Auth
- **Page Management**: Create, edit, delete, and organize pages
- **Hierarchical Structure**: Nest pages within pages for better organization
- **Block-Based Editor**: Rich text editing with support for:
  - Headings (H1, H2, H3)
  - Paragraphs
  - Bold, Italic, Code formatting
  - Bullet lists and numbered lists
  - Blockquotes
  - Code blocks
- **Real-Time Collaboration**: Changes sync in real-time across all clients
- **Favorites**: Mark important pages as favorites for quick access
- **Search**: Search through all your pages
- **Archive**: Archive pages you no longer need
- **Custom Icons**: Add emoji icons to your pages
- **Notion-like UI**: Clean, minimal interface inspired by Notion

## Tech Stack

- **Frontend**: Next.js 16 (App Router), React, TypeScript
- **Styling**: Tailwind CSS
- **Editor**: TipTap (ProseMirror-based)
- **Backend**: Supabase (PostgreSQL, Auth, Real-time)
- **Icons**: Lucide React

## Setup Instructions

### Prerequisites

- Node.js 18+ installed
- A Supabase account and project

### 1. Clone the repository

```bash
git clone <repository-url>
cd agentic-7fe18930
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to Project Settings > API to get your project URL and anon key
3. Go to the SQL Editor and run the schema from `supabase-schema.sql`

### 4. Configure environment variables

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 5. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 6. Create an account

1. Navigate to the login page
2. Click "Sign up" and create an account
3. Start creating pages!

## Database Schema

The application uses three main tables:

- **profiles**: User profile information
- **pages**: Page metadata (title, icon, hierarchy)
- **blocks**: Content blocks within pages

All tables have Row Level Security (RLS) enabled to ensure users can only access their own data.

## Deployment

### Deploy to Vercel

```bash
vercel deploy --prod
```

Make sure to add your environment variables in the Vercel dashboard:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## Usage

### Creating Pages

- Click "New Page" in the sidebar
- Or click the "+" icon next to any page to create a nested page

### Editing Content

- Click on any page to open the editor
- Type "/" for quick commands
- Hover over blocks to see formatting options
- Click the icon to change the page emoji

### Organizing Pages

- Drag pages to reorder (coming soon)
- Click the star icon to add to favorites
- Click the trash icon to archive a page

### Real-Time Collaboration

All changes are automatically synced in real-time. Open the same page in multiple tabs or devices to see live updates.

## License

MIT
