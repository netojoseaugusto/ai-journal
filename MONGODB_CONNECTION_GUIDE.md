# MongoDB Connection Setup Guide

## Current Issue

Your MongoDB connection is failing due to DNS resolution issues. Here's how to fix it:

## ✅ **Solution Steps:**

### 1. **Check MongoDB Atlas Cluster Status**

- Log into your [MongoDB Atlas Dashboard](https://cloud.mongodb.com)
- Ensure your cluster is **running** (not paused)
- If paused, click "Resume" to start it

### 2. **Get the Correct Connection String**

In MongoDB Atlas:

1. Go to your cluster
2. Click "Connect" → "Connect your application"
3. Choose "Node.js" and version "4.1 or later"
4. Copy the connection string

### 3. **Update Your .env File**

Replace your current `DATABASE_URL` with the correct format:

```env
# Correct MongoDB Atlas format:
DATABASE_URL="mongodb+srv://my_journal_app:3s7IwXl6ucEA8jk8@journal.y3hxiap.mongodb.net/journal?retryWrites=true&w=majority"

# Or if you have a different cluster:
DATABASE_URL="mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/journal?retryWrites=true&w=majority"
```

### 4. **Check Network Access**

In MongoDB Atlas:

1. Go to "Network Access" in the left sidebar
2. Ensure your IP address is whitelisted
3. Or add `0.0.0.0/0` for all IPs (less secure but works for development)

### 5. **Verify Database and Collection Names**

- Database name: `journal`
- Collection name: `intraday_notes`

## 🔧 **Current Prisma Schema**

Your schema is now flexible to work with existing data:

```prisma
model IntradayNote {
  id   String   @id @default(auto()) @map("_id") @db.ObjectId
  text String?
  date DateTime? @map("Date")

  @@map("intraday_notes")
}
```

## 🚀 **Test the Connection**

After updating your `.env` file:

```bash
# Generate Prisma client
npm run db:generate

# Test the app
npm run dev
```

## 📝 **Working with Existing Data**

The app will now:

- ✅ Connect to your existing collection
- ✅ Display all existing notes
- ✅ Handle missing fields gracefully
- ✅ Show proper error messages if connection fails

Your existing data will be preserved and displayed correctly once the connection is fixed!
