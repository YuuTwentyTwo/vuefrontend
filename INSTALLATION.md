# Installation Guide - BINA Archive

## Setup Instructions

### 1. Backend Setup

1. Navigate to backend directory:
```bash
cd ../backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file (copy from `env.example`):
```bash
cp env.example .env
```

4. (Optional) Add YouTube API key to `.env` for duration fetching:
```
YOUTUBE_API_KEY=your_api_key_here
```

5. Start backend server:
```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

Backend will run on `http://localhost:2800`

### 2. Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies (if not already installed):
```bash
npm install
```

3. Start frontend development server:
```bash
npm run dev
```

Frontend will run on `http://localhost:5173`

### 3. Environment Variables (Optional)

Create `.env` file in frontend directory (copy from `.env.example`):

**Untuk Development (Local):**
```env
# Website Backend (Port 2700) - Videos, YouTube API
VITE_WEBSITE_API_URL=http://localhost:2700

# Chat Backend (Port 2800) - Chat functionality
VITE_CHAT_API_URL=http://localhost:2800
```

**Untuk Production:**
```env
# Website Backend - Videos, YouTube API
VITE_WEBSITE_API_URL=https://archive.4yuu.xyz

# Chat Backend - Chat functionality
VITE_CHAT_API_URL=https://backend.4yuu.xyz
```

**Fallback (Optional):**
Jika tidak di-set, akan menggunakan default:
- Website Backend: `http://localhost:2700` (dev) atau `https://archive.4yuu.xyz` (prod)
- Chat Backend: `http://localhost:2800` (dev) atau `https://backend.4yuu.xyz` (prod)

## Quick Start

### Terminal 1 - Backend:
```bash
cd ../backend
npm install
npm run dev
```

### Terminal 2 - Frontend:
```bash
cd frontend
npm run dev
```

Open browser: `http://localhost:5173`

## API Endpoints

Backend API available at: `http://localhost:2800`

- `GET /videos` - Get all videos
- `GET /videos/:id` - Get single video
- `POST /videos` - Create video
- `PUT /videos/:id` - Update video
- `DELETE /videos/:id` - Delete video
- `GET /youtube/duration/:videoId` - Get YouTube video duration
- `POST /youtube/video-info` - Get YouTube video info
- `GET /health` - Health check

## Data Storage

Backend stores videos in `backend/data/videos.json` (auto-created on first run)

## YouTube API Key (Optional)

While not required, adding a YouTube Data API v3 key enables:
- Automatic duration fetching
- More detailed video information
- More reliable video data retrieval

Get your API key from: https://console.cloud.google.com/apis/credentials

