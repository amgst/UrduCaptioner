# YouTube Urdu Caption Generator

## Overview

A web application that allows users to generate Urdu captions for YouTube videos and download them as MP4 files with embedded subtitles. Users can paste a YouTube URL, customize caption styling (font size, position, colors), translate captions to Urdu using AI, and export the final video with burned-in subtitles.

The application provides a streamlined workflow: video input → caption customization → AI translation → video processing and download.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React with TypeScript and Vite as the build tool

**UI Component Library**: shadcn/ui components built on Radix UI primitives
- Material Design 3 inspired design system
- Dark mode as primary theme with light mode support
- Custom color palette defined in CSS variables (HSL color space)
- Responsive layouts using Tailwind CSS

**State Management**: 
- React hooks for local component state
- TanStack Query (React Query) for server state management and API calls
- No global state management library (Redux/Zustand) - component-level state is sufficient

**Routing**: Wouter (lightweight routing library)

**Key Design Decisions**:
- TypeScript for type safety across the application
- Path aliases configured (`@/` for client, `@shared/` for shared types)
- Component-driven architecture with reusable UI primitives
- Progressive disclosure pattern for UI complexity

### Backend Architecture

**Framework**: Express.js with TypeScript

**API Design**: RESTful API endpoints
- `/api/video/info` - Fetch YouTube video metadata and captions
- `/api/video/translate` - Translate captions to Urdu using AI
- Additional endpoints for video processing

**Video Processing Pipeline**:
1. YouTube video download using `@distube/ytdl-core`
2. Caption extraction using `youtube-transcript`
3. Translation via OpenAI API
4. Video rendering with embedded captions using FFmpeg (`fluent-ffmpeg` wrapper)

**Data Storage Strategy**: 
- In-memory storage (`MemStorage` class) as default implementation
- Designed with interface (`IStorage`) to support future database integration
- Video jobs tracked with status (pending, processing, complete)

**Development Setup**:
- Vite middleware in development for HMR
- Static file serving in production
- Custom logging middleware for API requests

### Database Schema

**ORM**: Drizzle ORM with PostgreSQL dialect

**Tables**:

1. **users**
   - `id` (varchar, primary key, auto-generated UUID)
   - `username` (text, unique, not null)
   - `password` (text, not null)

2. **video_jobs**
   - `id` (varchar, primary key, auto-generated UUID)
   - `youtubeUrl` (text, not null)
   - `videoId` (text, not null)
   - `title` (text, nullable)
   - `captions` (jsonb, nullable) - Original captions
   - `urduCaptions` (jsonb, nullable) - Translated captions
   - `status` (text, default "pending")
   - `createdAt` (timestamp, auto-generated)

**Schema Design Rationale**:
- JSON columns for flexible caption storage (variable length, nested structure)
- Status field enables job tracking and async processing
- Separate fields for original and translated captions allow comparison

**Note**: Database configured but currently using in-memory storage. Migration path exists through `IStorage` interface.

### External Dependencies

**Third-Party Services**:
1. **OpenAI API** - Caption translation to Urdu (GPT models)
   - Requires `OPENAI_API_KEY` environment variable
   
2. **YouTube** - Video and caption source
   - Uses `@distube/ytdl-core` for video download
   - Uses `youtube-transcript` for caption extraction

**Database**:
- **Neon Serverless PostgreSQL** (via `@neondatabase/serverless`)
- Requires `DATABASE_URL` environment variable
- Connection pooling supported for serverless environments

**Media Processing**:
- **FFmpeg** - Video manipulation and caption burning
- Installed via `@ffmpeg-installer/ffmpeg` (platform-specific binaries)
- Used for adding subtitle overlays to video streams

**Font Services**:
- **Google Fonts** - Typography
  - Inter (UI elements)
  - Noto Nastaliq Urdu (Urdu captions)
  - JetBrains Mono (timestamps)

**Build and Development Tools**:
- Vite for frontend bundling and dev server
- esbuild for backend bundling
- TypeScript for compilation
- Tailwind CSS for styling
- PostCSS with Autoprefixer

**Authentication**: 
- Session-based (configured with `connect-pg-simple` for PostgreSQL session storage)
- Not currently implemented in routes but infrastructure present