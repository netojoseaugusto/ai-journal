# Journal App

A modern journaling application built with Next.js, TypeScript, Shadcn UI, and Prisma ORM with dynamic field support.

## Tech Stack

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: Shadcn UI
- **Database**: MongoDB Atlas
- **ORM**: Prisma ORM
- **Features**: Dynamic field rendering, flexible schema support

## Getting Started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Set up environment variables:
   Create a `.env` file in the root directory with:

   ```
   DATABASE_URL=mongodb+srv://username:password@cluster.mongodb.net/database_name
   ```

   Replace `username`, `password`, `cluster`, and `database_name` with your MongoDB Atlas credentials.

3. Set up the database:
   MongoDB doesn't require schema migrations like SQL databases. Your existing collection will work directly with the Prisma schema defined in `prisma/schema.prisma`.

4. Run the development server:

   ```bash
   npm run dev
   ```

5. Generate Prisma client:

   ```bash
   npm run db:generate
   ```

6. Open [http://localhost:3001](http://localhost:3001) in your browser.

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run db:generate` - Generate Prisma client
- `npm run db:push` - Push schema changes to MongoDB
- `npm run db:studio` - Open Prisma Studio

## Project Structure

```
src/
├── app/                 # Next.js app directory
│   ├── api/            # API routes
│   └── page.tsx        # Main journal page
├── components/          # Reusable components
│   └── ui/             # Shadcn UI components
├── lib/                # Utility functions
│   └── db/             # Database configuration and queries
prisma/
└── schema.prisma       # Prisma schema definition
```

## Database Schema

The project is configured to work with your existing MongoDB Atlas collection with **dynamic field support**:

**Database:** `journal`  
**Collection:** `intraday_notes`

**Core fields:**

- `_id` - Primary key (MongoDB ObjectId)
- `text` - Note content (string)
- `Date` - Note date (string format: "DD-MM-YYYY HH:MM:SS")

**Dynamic fields:** The application automatically detects and displays **ALL fields** from your MongoDB documents, regardless of structure. This includes:

- Any additional custom fields you add
- Nested objects (displayed as pretty-printed JSON)
- Arrays and complex data types
- Fields added in the future (no code changes needed)

**Note**: This flexible schema preserves your existing data and automatically adapts to any document structure in your collection.

## Features

### 🎯 **Dynamic Field Support**

- **Automatic field detection**: Displays ALL fields from your MongoDB documents
- **Flexible schema**: Works with any document structure
- **Future-proof**: New fields automatically appear without code changes
- **Smart rendering**: Different display for strings, objects, dates, and arrays

### 📱 **Modern UI**

- **Responsive design**: Works on desktop and mobile
- **Real-time updates**: Refresh button to reload data
- **Error handling**: Clear error messages with troubleshooting tips
- **Loading states**: Smooth user experience

### 🔧 **Developer Experience**

- **TypeScript**: Full type safety
- **Prisma ORM**: Modern database toolkit
- **API routes**: RESTful endpoints for data access
- **Hot reload**: Fast development with Next.js

## API Endpoints

- `GET /api/notes` - Fetch all notes with dynamic field support
- Returns all fields from MongoDB documents automatically

## Usage

The application automatically:

1. Connects to your MongoDB Atlas collection
2. Fetches all documents with complete field structure
3. Displays every field in a clean, organized UI
4. Handles different data types appropriately
5. Preserves all existing data without modification

Visit **http://localhost:3001** to see your journal entries with all fields displayed dynamically!
