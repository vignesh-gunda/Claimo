# Claimo - AI-Powered Expense Management

Process expense reports in 30 seconds instead of 15 minutes using an autonomous AI agent.

## Overview

Claimo integrates four key technologies through an intelligent agent:

1. **Anthropic Claude** - Vision-based OCR and multi-step reasoning
2. **Redis** - Fast in-memory receipt storage
3. **Sanity CMS** - Dynamic policy management
4. **Skyflow** - PII tokenization and compliance

## Tech Stack

- **Frontend**: Next.js 14, React, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Agent**: Anthropic SDK with tool calling
- **Storage**: Redis (Upstash)
- **CMS**: Sanity v3
- **Security**: Skyflow SDK
- **Testing**: fast-check (property-based testing)

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Redis instance (local or Upstash)
- Anthropic API key
- Sanity project
- Skyflow vault

### Installation

1. Clone the repository
2. Install dependencies:

```bash
npm install
```

3. Copy `.env.example` to `.env` and fill in your credentials:

```bash
cp .env.example .env
```

4. Run the development server:

```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Home page
├── components/            # React components
├── lib/                   # Core business logic
│   ├── agent/            # Expense agent implementation
│   ├── tools/            # Agent tools
│   ├── redis/            # Redis client
│   ├── sanity/           # Sanity client
│   └── skyflow/          # Skyflow client
├── types/                 # TypeScript type definitions
├── __tests__/            # Test files
├── docs/                  # Documentation
│   ├── SETUP-COMPLETE.md # Setup completion guide
│   ├── CONSOLE-URLS.md   # Service console URLs
│   └── ...               # Other documentation
├── scripts/               # Utility scripts
│   ├── verify-setup.js   # Verify installation
│   ├── test-env.js       # Test environment variables
│   └── ...               # Other scripts
└── .kiro/specs/          # Feature specifications
```

## Features

- ✅ Receipt image upload (JPG, PNG, PDF)
- ✅ AI-powered OCR with Claude Vision
- ✅ Automatic expense categorization
- ✅ Policy validation against company rules
- ✅ PII tokenization for security
- ✅ Fraud detection and risk scoring
- ✅ Transparent agent reasoning
- ✅ Instant approval decisions

## Testing

### Run Tests:
```bash
npm test
npm run test:watch  # Watch mode
```

### Verify Setup:
```bash
node scripts/verify-setup.js        # Check dependencies
node scripts/test-env.js            # Check environment variables
node scripts/test-skyflow-connection.js  # Test Skyflow
node scripts/test-sanity-connection.js   # Test Sanity
```

See [scripts/README.md](scripts/README.md) for more testing utilities.

## License

MIT
