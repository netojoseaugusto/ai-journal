# Journal App

A modern journaling application built with Next.js, TypeScript, Shadcn UI, and Drizzle ORM.

## Tech Stack

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: Shadcn UI
- **Database**: MongoDB Atlas
- **ORM**: Drizzle ORM

## Getting Started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Set up environment variables:
   Create a `.env.local` file in the root directory with:

   ```
   DATABASE_URL=mongodb+srv://username:password@cluster.mongodb.net/database_name
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   ```

   Replace `username`, `password`, `cluster`, and `database_name` with your MongoDB Atlas credentials.

3. Set up the database:
   MongoDB doesn't require schema migrations like SQL databases. Your existing collection will work directly with the Drizzle ORM schema defined in `src/lib/db/schema.ts`.

4. Run the development server:

   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run db:generate` - MongoDB doesn't require schema migrations
- `npm run db:migrate` - MongoDB doesn't require schema migrations
- `npm run db:push` - MongoDB doesn't require schema migrations
- `npm run db:studio` - Use MongoDB Compass or Atlas UI to view your data

## Project Structure

```
src/
├── app/                 # Next.js app directory
├── components/          # Reusable components
│   └── ui/             # Shadcn UI components
├── lib/                # Utility functions
│   └── db/             # Database configuration and schema
└── styles/             # Global styles
```

## Database Schema

The project is configured to work with your existing MongoDB Atlas collection:

**Database:** `journal`  
**Collection:** `intraday_notes`

**Required fields:**

- `_id` - Primary key (MongoDB ObjectId)
- `text` - Note content (string)
- `Date` - Note date (Date)

**Additional fields:** The schema is flexible and supports any additional fields that may appear in your collection using the `[key: string]: any` pattern.

**Note**: This schema is designed to work with your existing MongoDB Atlas collection. You can modify the field names and types in `src/lib/db/schema.ts` to match your existing collection structure.

## Database Queries

The project includes pre-built query functions in `src/lib/db/queries.ts`:

- `getAllIntradayNotes()` - Fetch all intraday notes
- `getIntradayNoteById(id)` - Fetch a specific note by ID
- `createIntradayNote(text, date, additionalFields?)` - Create a new note
- `updateIntradayNote(id, text, date, additionalFields?)` - Update an existing note
- `deleteIntradayNote(id)` - Delete a note
- `getIntradayNotesByDate(date)` - Fetch notes by specific date

Example usage:

```typescript
import { getAllIntradayNotes, createIntradayNote } from "@/lib/db/queries";

// Fetch all notes
const notes = await getAllIntradayNotes();

// Create a new note
await createIntradayNote("My trading note", new Date());

// Create a note with additional fields
await createIntradayNote("Market analysis", new Date(), {
  symbol: "AAPL",
  sentiment: "bullish",
  price: 150.25,
});
```
