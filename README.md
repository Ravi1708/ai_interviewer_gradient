# AI Interview Trainer

A full-stack application that turns a resume and job description into a high-pressure mock interview with AI-powered feedback and insights.

## Overview

This project helps candidates practice for real interviews with AI-led prompts, follow-ups, and actionable performance reports. No more generic question banks or vague advice — get a tailored experience that helps you improve where it actually matters.

## Tech Stack

### Frontend

- **Framework**: Next.js 16 (App Router)
- **Styling**: Tailwind CSS 4
- **UI Components**: Shadcn UI + Base UI
- **State**: React Query
- **Icons**: Lucide React
- **Real-time**: Socket.io-client for audio transcription

### Backend

- **Framework**: NestJS
- **AI Integration**: DigitalOcean Gradient AI
- **Storage**: File system for resume uploads and session data
- **Audio Processing**: Speech-to-text via DigitalOcean Gradient

## Project Structure

```
├── app/                    # Next.js frontend (App Router)
│   ├── api/               # API routes for interview operations
│   │   ├── analyze-jd/
│   │   ├── analyze-resume/
│   │   ├── evaluate-answer/
│   │   ├── generate-questions/
│   │   ├── generate-report/
│   │   ├── plan-questions/
│   │   ├── sessions/
│   │   ├── transcribe-answer/
│   │   └── upload-resume/
│   ├── history/           # Interview history page
│   ├── input/             # Resume/JD input page
│   ├── interview/         # Live interview interface
│   │   └── voice/         # Voice interview (deprecated)
│   ├── questions/         # Question review page
│   └── report/            # Performance report page
├── backend/               # NestJS backend
│   ├── src/
│   │   ├── agents/        # AI agent modules
│   │   │   ├── evaluation/
│   │   │   ├── feedback-coach/
│   │   │   ├── jd-analyzer/
│   │   │   ├── question-planner/
│   │   │   └── resume-analyzer/
│   │   ├── api/           # API controllers
│   │   ├── common/        # Shared DTOs
│   │   ├── digitalocean-gradient/  # AI service integration
│   │   ├── health/        # Health check endpoints
│   │   ├── orchestrator/  # Interview orchestration
│   │   └── storage/       # File and session storage
│   └── uploads/           # Uploaded resumes and audio
├── components/            # Shared React components
└── public/                # Static assets
```

## Getting Started

### Prerequisites

- Node.js 20+
- npm or pnpm
- DigitalOcean Gradient API key

### Installation

1. Clone the repository

2. Install dependencies:

```bash
# Frontend
npm install
# or
pnpm install

# Backend
cd backend
npm install
# or
pnpm install
```

3. Set up environment variables:

Create a `.env` file in the `backend` directory:

```env
DO_GRADIENT_API_KEY=your-gradient-api-key
DO_GRADIENT_BASE_URL=your-digitalocean-gradient-base-url
DO_GRADIENT_MODEL=your-modal-name
DO_GRADIENT_TRANSCRIPTION_BASE_URL=your-digitalocean-gradient-transcription-base-url
DO_GRADIENT_TRANSCRIPTION_API_KEY=transcription-api-key
DO_GRADIENT_TRANSCRIPTION_MODEL=transcription-modal
PORT=3001
```

4. Run the development servers:

```bash
# Frontend (from root)
npm run dev
# or
pnpm dev

# Backend (from backend directory)
npm run start:dev
# or
pnpm start:dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the frontend.

## Features

### 1. Resume Analysis

- Extracts signals from uploaded or pasted resumes
- Understands experience, tools, and likely strengths
- Formats resume data for AI processing

### 2. JD Skill-Gap Analysis

- Compares role requirements against resume content
- Identifies covered and missing keywords
- Maps skill alignment for the target position

### 3. AI Question Generation

- Builds interview sets aligned to the role
- Mix of technical, behavioral, and follow-up prompts
- Avoids generic question banks

### 4. Live Interview Flow

- Realistic question-and-answer experience
- Room for follow-up prompts and deeper probing
- Text-based interaction (primary mode)

### 5. Answer Evaluation

- Scores relevance, clarity, confidence, and completeness
- Detailed feedback beyond simple pass/fail
- Performance metrics for each answer

### 6. Final Feedback Report

- Summary of what you did well
- What you missed
- JD coverage analysis
- Concrete improvement directions

### 7. Audio Transcription

- Upload audio recordings of interview answers
- Automatic speech-to-text conversion via DigitalOcean Gradient
- Transcribed answers are evaluated like text responses

## API Endpoints

### Interview Operations

- `POST /api/analyze-resume` - Analyze uploaded resume
- `POST /api/analyze-jd` - Analyze job description
- `POST /api/generate-questions` - Generate interview questions
- `POST /api/plan-questions` - Plan interview flow
- `POST /api/evaluate-answer` - Evaluate candidate answer
- `POST /api/generate-report` - Generate final report
- `POST /api/transcribe-answer` - Transcribe audio to text

### Session Management

- `POST /api/sessions` - Create new interview session
- `GET /api/sessions/:sessionId` - Get session details
- `POST /api/upload-resume` - Upload resume file
- `DELETE /api/sessions/:sessionId` - Delete interview session

## AI Agents

The backend uses modular AI agents for different tasks:

- **Resume Analyzer**: Extracts and structures resume information
- **JD Analyzer**: Analyzes job descriptions for requirements
- **Question Planner**: Creates interview question sequences
- **Evaluation Agent**: Scores and evaluates candidate answers
- **Feedback Coach**: Generates actionable improvement suggestions

## Voice Interview Status

**Note**: The voice interview feature using Google Gemini Live API has been removed. The application now focuses on text-based interviews with optional audio transcription.

### Removed Components

- Voice interview WebSocket endpoints (`/api/voice-session/*`)
- Voice interview page (`/interview/voice`)
- LiveInterviewAgent backend service
- GoogleGenAI client initialization
- Voice-specific React hooks (`useVoiceAudio`, `useVoiceInterviewFlow`, `useVoiceTranscript`)

### Audio Transcription

Audio is still supported through the `/api/transcribe-answer` endpoint, which converts uploaded audio files to text using DigitalOcean Gradient's transcription service.

## Deployment

### Vercel (Frontend)

The easiest way to deploy the frontend is using [Vercel Platform](https://vercel.com/new).

### Backend

Deploy the NestJS backend to your preferred platform (DigitalOcean App Platform, AWS, etc.):

```bash
cd backend
npm run build
npm run start:prod
```

## Development

### Linting

```bash
# Frontend
npm run lint

# Backend
cd backend
npm run lint
```

### Testing

```bash
# Backend tests
cd backend
npm run test
npm run test:cov
```

## Author

Developed by [Ravi](https://github.com/Ravi1708)

## License

This project is private and for educational/hackathon purposes.

## Acknowledgments

- Built with [Next.js](https://nextjs.org)
- Backend powered by [NestJS](https://nestjs.com)
- AI integration via [DigitalOcean Gradient](https://cloud.digitalocean.com/products/gradient)
- UI components from [Shadcn UI](https://ui.shadcn.com)
