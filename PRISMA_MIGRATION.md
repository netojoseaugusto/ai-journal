# Migration from Drizzle to Prisma

## What Changed

✅ **Completed Migration Steps:**

1. Removed Drizzle ORM dependencies (`drizzle-orm`, `drizzle-kit`)
2. Installed Prisma dependencies (`prisma`, `@prisma/client`)
3. Created Prisma schema with MongoDB configuration
4. Updated database connection to use Prisma Client
5. Converted all Drizzle queries to Prisma queries
6. Updated package.json scripts
7. Cleaned up Drizzle-related files

## New Prisma Schema

The schema is now located at `prisma/schema.prisma`:

```prisma
model IntradayNote {
  id   String @id @default(auto()) @map("_id") @db.ObjectId
  text String
  date DateTime @map("Date")

  @@map("intraday_notes")
}
```

## Updated Database Connection

The database connection now uses Prisma Client with proper singleton pattern for development:

```typescript
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const db = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
```

## Available Scripts

- `npm run db:generate` - Generate Prisma Client
- `npm run db:push` - Push schema changes to MongoDB
- `npm run db:studio` - Open Prisma Studio

## Usage Example

```typescript
import { createIntradayNote, getAllIntradayNotes } from "@/lib/db/queries";

// Create a new note
const newNote = await createIntradayNote(
  "This is my journal entry",
  new Date()
);

// Get all notes
const allNotes = await getAllIntradayNotes();
```

## Next Steps

1. Make sure your `DATABASE_URL` environment variable is set correctly
2. Run `npm run db:push` to sync your schema with MongoDB
3. Your existing code should work without changes as the query functions maintain the same interface
