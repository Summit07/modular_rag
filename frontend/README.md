# RAGS Frontend — Next.js

A modern Next.js 15 frontend with App Router, TypeScript, Tailwind CSS, and `next-themes` dark/light mode for the RAG modular application.

## Features

- **Next.js 15 App Router** with React 19 & TypeScript
- **Tailwind CSS v4** styling with responsive 2-column layout
- **Dark & Light Mode** with `next-themes` (supports Light, Dark, and System preference)
- **Document Management**:
  - Upload `.docx` documents with real-time upload progress and indexing indicators
  - List indexed documents with chunk count and upload timestamp
  - Delete documents with confirmation and feedback
  - Refresh document list
- **RAG Chat Interface**:
  - Ask questions against indexed DOCX documents
  - Thinking indicators with animated feedback
  - Sources disclosure list with filename, chunk index, relevance score, and excerpt quotes
  - Clear conversation support
  - Keyboard shortcut: Enter to submit, Shift+Enter for newline
- **Backend Health Check**: Live indicator showing backend connectivity and active vector DB

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure Environment

Copy `.env.local.example` to `.env.local` if needed:

```bash
NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Build for Production

```bash
npm run build
npm start
```
