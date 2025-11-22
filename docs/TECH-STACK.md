# 🛠️ Complete Tech Stack for Claimo Project

## 📋 Overview

This document lists every language, framework, library, and tool you'll use to build Claimo.

**Updated Stack:** Next.js + TypeScript (Single Project Architecture)

---

## 🎯 Tech Stack Summary

### **Languages:**
- TypeScript (Primary)
- JavaScript (ES6+)
- JSON
- Markdown

### **Runtime:**
- Node.js (v18+ recommended)

### **Framework:**
- Next.js 14+ (App Router)
  - Frontend (React)
  - Backend (API Routes)

### **Databases & Storage:**
- Redis (In-memory storage)

### **AI & Services:**
- Anthropic Claude API
- Sanity CMS
- Skyflow Vault

---

## 📦 Complete Breakdown

### 1. **CORE LANGUAGES**

#### TypeScript
- **What:** Primary programming language (JavaScript with types)
- **Where:** Frontend + Backend (entire project)
- **Version:** 5.x+
- **Features Used:**
  - Type safety
  - Interfaces and types
  - Async/await
  - Arrow functions
  - Destructuring
  - Template literals
  - Modules (import/export)
  - Generics
- **Why:** Catch errors before runtime, better IDE support, self-documenting code

#### JavaScript (ES6+)
- **What:** Underlying language (TypeScript compiles to JavaScript)
- **Where:** Runtime execution
- **Version:** ES6+ (modern JavaScript)

#### JSON
- **What:** Data format
- **Where:** API responses, configuration files
- **Used For:**
  - Receipt data structure
  - API communication
  - Configuration files

#### Markdown
- **What:** Documentation format
- **Where:** README, docs, specs
- **Used For:**
  - Project documentation
  - Setup guides
  - Requirements

---

### 2. **RUNTIME ENVIRONMENT**

#### Node.js
- **Version:** v18.x or higher (LTS recommended)
- **What:** JavaScript runtime for backend
- **Why:** Runs JavaScript on the server
- **Install:**
  ```bash
  # macOS
  brew install node
  
  # Or download from nodejs.org
  ```

#### npm (Node Package Manager)
- **Version:** Comes with Node.js
- **What:** Package manager
- **Used For:** Installing dependencies

---

### 3. **FULL-STACK FRAMEWORK**

#### Next.js
- **Version:** 14.x+ (App Router)
- **What:** React framework with built-in backend
- **Used For:**
  - Frontend UI (React)
  - Backend API routes
  - Server-side rendering
  - File-based routing
  - Image optimization
- **Install:** `npx create-next-app@latest --typescript`
- **Why:** Single project, faster development, production-ready

#### Next.js Features Used:
- **App Router:** Modern routing system
- **API Routes:** Backend endpoints in `/app/api/`
- **Server Components:** Optimized rendering
- **TypeScript:** Built-in support
- **Tailwind CSS:** Utility-first styling

#### Core Libraries:

##### @anthropic-ai/sdk
- **Version:** Latest
- **What:** Official Anthropic SDK
- **Used For:**
  - Claude API integration
  - Vision API (OCR)
  - Agent tool use
- **Install:** `npm install @anthropic-ai/sdk`

##### redis
- **Version:** ^4.6.0
- **What:** Redis client for Node.js
- **Used For:**
  - Storing receipt images
  - Fast in-memory access
- **Install:** `npm install redis`

##### @sanity/client
- **Version:** ^6.0.0
- **What:** Sanity CMS client
- **Used For:**
  - Querying expense policies
  - CMS integration
- **Install:** `npm install @sanity/client`

##### @skyflowapi/node-sdk
- **Version:** Latest
- **What:** Skyflow SDK for Node.js
- **Used For:**
  - PII tokenization
  - Vault operations
- **Install:** `npm install @skyflowapi/node-sdk`

##### TypeScript Types
- **Version:** Built-in with Next.js
- **What:** Type definitions
- **Used For:**
  - Type safety
  - IDE autocomplete
  - Error prevention
- **Install:** Included with Next.js TypeScript setup

---

### 4. **FRONTEND (Built into Next.js)**

#### React
- **Version:** ^18.2.0 (included with Next.js)
- **What:** UI library
- **Used For:**
  - Building user interface
  - Component-based architecture
- **Note:** Comes with Next.js, no separate install needed

#### Tailwind CSS
- **Version:** ^3.4.0
- **What:** Utility-first CSS framework
- **Used For:**
  - Styling components
  - Responsive design
  - Modern UI
- **Install:** Included with Next.js setup

#### React Libraries:

##### react-dropzone
- **Version:** ^14.2.0
- **What:** Drag-and-drop file upload
- **Used For:**
  - Receipt image upload UI
  - Drag-and-drop functionality
- **Install:** `npm install react-dropzone`

**Note:** No need for axios - Next.js uses native fetch API

---

### 5. **DATABASES & STORAGE**

#### Redis
- **Version:** 7.x
- **What:** In-memory data store
- **Used For:**
  - Receipt image storage (base64)
  - Fast key-value access
  - Temporary data caching
- **Install:**
  ```bash
  # macOS
  brew install redis
  
  # Linux
  sudo apt-get install redis-server
  
  # Or use Redis Cloud (free tier)
  ```

---

### 6. **AI & EXTERNAL SERVICES**

#### Anthropic Claude API
- **Model:** claude-3-5-sonnet-20241022
- **What:** AI agent and vision API
- **Used For:**
  - Receipt OCR (Vision API)
  - Agent reasoning
  - Fraud detection
  - Tool orchestration
- **Docs:** https://docs.anthropic.com

#### Sanity CMS
- **Version:** v3
- **What:** Headless CMS
- **Used For:**
  - Expense policy management
  - Dynamic content
  - Finance team interface
- **Docs:** https://www.sanity.io/docs

#### Skyflow Vault
- **What:** Data privacy vault
- **Used For:**
  - PII tokenization
  - Secure data storage
  - Compliance (GDPR/CCPA)
- **Docs:** https://docs.skyflow.com

---

### 7. **DEVELOPMENT TOOLS**

#### Git
- **What:** Version control
- **Used For:**
  - Code versioning
  - Collaboration
- **Install:** `brew install git` or download from git-scm.com

#### VS Code (Recommended)
- **What:** Code editor
- **Extensions:**
  - ESLint
  - Prettier
  - JavaScript (ES6) code snippets
  - REST Client
- **Download:** https://code.visualstudio.com

#### Postman (Optional)
- **What:** API testing tool
- **Used For:**
  - Testing backend endpoints
  - Debugging API calls
- **Download:** https://www.postman.com

#### Redis CLI
- **What:** Redis command-line interface
- **Used For:**
  - Testing Redis connections
  - Debugging storage
- **Comes with:** Redis installation

---

### 8. **DEPLOYMENT TOOLS**

#### Vercel CLI (Frontend)
- **What:** Deployment platform for React
- **Used For:**
  - Deploying frontend
  - Hosting static site
- **Install:** `npm install -g vercel`

#### ngrok (Backend - Demo)
- **What:** Tunneling tool
- **Used For:**
  - Exposing local backend to internet
  - Live demos
- **Install:** `npm install -g ngrok`

#### Railway.app (Backend - Optional)
- **What:** Cloud platform
- **Used For:**
  - Deploying backend
  - Hosting Node.js app
- **Docs:** https://railway.app

---

### 9. **SANITY STUDIO TOOLS**

#### @sanity/cli
- **Version:** ^3.0.0
- **What:** Sanity command-line tool
- **Used For:**
  - Creating Sanity projects
  - Deploying Sanity Studio
  - Managing schemas
- **Install:** `npm install -g @sanity/cli`

---

## 📦 Complete Package.json

### Single Project (package.json):

```json
{
  "name": "claimo-agent",
  "version": "1.0.0",
  "description": "Claimo AI Agent - Next.js + TypeScript",
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "type-check": "tsc --noEmit"
  },
  "dependencies": {
    "next": "^14.1.0",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "@anthropic-ai/sdk": "^0.20.0",
    "@sanity/client": "^6.15.0",
    "@skyflowapi/node-sdk": "^1.0.0",
    "redis": "^4.6.13",
    "react-dropzone": "^14.2.3"
  },
  "devDependencies": {
    "@types/node": "^20.11.0",
    "@types/react": "^18.2.0",
    "@types/react-dom": "^18.2.0",
    "typescript": "^5.3.0",
    "tailwindcss": "^3.4.0",
    "postcss": "^8.4.0",
    "autoprefixer": "^10.4.0",
    "eslint": "^8.56.0",
    "eslint-config-next": "^14.1.0"
  }
}
```

---

## 🔧 Installation Commands

### Complete Setup (Next.js + TypeScript):

```bash
# 1. Install Node.js (if not installed)
# Download from nodejs.org or:
brew install node  # macOS

# 2. Install Redis
brew install redis  # macOS
sudo apt-get install redis-server  # Linux

# 3. Install Sanity CLI
npm install -g @sanity/cli

# 4. Create Next.js project with TypeScript
npx create-next-app@latest claimo-agent \
  --typescript \
  --tailwind \
  --app \
  --src-dir \
  --import-alias "@/*"

cd claimo-agent

# 5. Install all dependencies
npm install @anthropic-ai/sdk @sanity/client redis @skyflowapi/node-sdk react-dropzone

# 6. Install TypeScript types
npm install --save-dev @types/node

# 7. Sanity Studio setup (separate project)
cd ..
mkdir sanity-studio && cd sanity-studio
sanity init

# 8. Optional: Install deployment tools
npm install -g vercel
```

---

## 🎯 Tech Stack by Feature

### Receipt Upload & Processing:
- **Frontend:** Next.js (React) + react-dropzone + TypeScript
- **Backend:** Next.js API Routes + TypeScript
- **Storage:** Redis
- **AI:** Anthropic Claude Vision

### Policy Management:
- **CMS:** Sanity
- **Client:** @sanity/client (TypeScript)
- **Interface:** Sanity Studio

### Security & Compliance:
- **Vault:** Skyflow
- **SDK:** @skyflowapi/node-sdk (TypeScript)

### Agent Intelligence:
- **AI:** Anthropic Claude
- **SDK:** @anthropic-ai/sdk (TypeScript)
- **Model:** claude-3-5-sonnet-20241022

### Type Safety:
- **Language:** TypeScript
- **Types:** Built-in for all SDKs
- **Validation:** Compile-time type checking

---

## 📁 Project Structure (Next.js + TypeScript)

```
claimo-agent/
├── src/
│   ├── app/
│   │   ├── page.tsx                    # Main upload page (Frontend)
│   │   ├── layout.tsx                  # Root layout
│   │   ├── globals.css                 # Global styles
│   │   └── api/
│   │       └── process-expense/
│   │           └── route.ts            # Agent API endpoint (Backend)
│   ├── lib/
│   │   ├── anthropic.ts                # Claude client setup
│   │   ├── redis.ts                    # Redis client setup
│   │   ├── sanity.ts                   # Sanity client setup
│   │   └── skyflow.ts                  # Skyflow client setup
│   ├── types/
│   │   └── index.ts                    # TypeScript type definitions
│   └── components/
│       ├── UploadZone.tsx              # Drag-and-drop component
│       ├── ResultsDisplay.tsx          # Results component
│       └── AgentReasoning.tsx          # Reasoning display
├── public/
│   └── images/                         # Static assets
├── .env.local                          # Environment variables
├── next.config.js                      # Next.js configuration
├── tsconfig.json                       # TypeScript configuration
├── tailwind.config.ts                  # Tailwind CSS config
├── package.json                        # Dependencies
└── README.md                           # Documentation
```

## 📚 Learning Resources

### TypeScript:
- TypeScript Handbook: https://www.typescriptlang.org/docs/handbook/intro.html
- TypeScript in 5 minutes: https://www.typescriptlang.org/docs/handbook/typescript-in-5-minutes.html

### Next.js:
- Next.js Docs: https://nextjs.org/docs
- Next.js Tutorial: https://nextjs.org/learn
- API Routes: https://nextjs.org/docs/app/building-your-application/routing/route-handlers

### React:
- React Docs: https://react.dev
- React with TypeScript: https://react.dev/learn/typescript

### Tailwind CSS:
- Tailwind Docs: https://tailwindcss.com/docs
- Tailwind with Next.js: https://tailwindcss.com/docs/guides/nextjs

### Redis:
- Redis Docs: https://redis.io/docs
- Node Redis: https://github.com/redis/node-redis

### Anthropic:
- Claude Docs: https://docs.anthropic.com
- API Reference: https://docs.anthropic.com/claude/reference
- TypeScript SDK: https://github.com/anthropics/anthropic-sdk-typescript

### Sanity:
- Sanity Docs: https://www.sanity.io/docs
- Sanity Studio: https://www.sanity.io/docs/sanity-studio
- TypeScript Client: https://www.sanity.io/docs/js-client

### Skyflow:
- Skyflow Docs: https://docs.skyflow.com

---

## 🔍 Tech Stack Diagram

```
┌─────────────────────────────────────────────────────┐
│         NEXT.JS + TYPESCRIPT (Single Project)       │
│                                                     │
│  ┌──────────────────────────────────────────────┐  │
│  │  FRONTEND (React + TypeScript)               │  │
│  │  ┌────────────────────────────────────────┐  │  │
│  │  │ app/page.tsx                           │  │  │
│  │  │ - Upload UI (react-dropzone)           │  │  │
│  │  │ - Results Display                      │  │  │
│  │  │ - Agent Reasoning View                 │  │  │
│  │  │ - Tailwind CSS Styling                 │  │  │
│  │  └────────────────────────────────────────┘  │  │
│  └──────────────────────────────────────────────┘  │
│                      ↓ fetch API                    │
│  ┌──────────────────────────────────────────────┐  │
│  │  BACKEND (API Routes + TypeScript)           │  │
│  │  ┌────────────────────────────────────────┐  │  │
│  │  │ app/api/process-expense/route.ts       │  │  │
│  │  │ - File upload handling                 │  │  │
│  │  │ - AI Agent orchestration               │  │  │
│  │  │ - Tool use logic                       │  │  │
│  │  │ - Multi-step reasoning                 │  │  │
│  │  └────────────────────────────────────────┘  │  │
│  └──────────────────────────────────────────────┘  │
│                                                     │
│  ┌──────────────────────────────────────────────┐  │
│  │  SHARED LIBRARIES (lib/ + TypeScript)        │  │
│  │  - lib/anthropic.ts (Claude client)          │  │
│  │  - lib/redis.ts (Redis client)               │  │
│  │  - lib/sanity.ts (Sanity client)             │  │
│  │  - lib/skyflow.ts (Skyflow client)           │  │
│  │  - types/index.ts (TypeScript types)         │  │
│  └──────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────┘
         ↓           ↓           ↓           ↓
    ┌────────┐  ┌────────┐  ┌────────┐  ┌────────┐
    │ Claude │  │ Redis  │  │ Sanity │  │Skyflow │
    │ Vision │  │ Store  │  │  CMS   │  │ Vault  │
    └────────┘  └────────┘  └────────┘  └────────┘
```

---

## ✅ Prerequisites Checklist

Before starting development, ensure you have:

- [ ] **Node.js** (v18+) installed
- [ ] **npm** (comes with Node.js)
- [ ] **Git** installed
- [ ] **Redis** installed (local or cloud)
- [ ] **Code editor** (VS Code recommended)
- [ ] **Terminal/Command line** access
- [ ] **Web browser** (Chrome/Firefox recommended)

### Optional but Recommended:
- [ ] **Postman** for API testing
- [ ] **Redis GUI** (RedisInsight) for debugging
- [ ] **React DevTools** browser extension

---

## 🎓 Skill Level Required

### Must Have:
- ✅ Basic JavaScript knowledge
- ✅ Understanding of async/await
- ✅ Basic React concepts
- ✅ REST API concepts

### Nice to Have:
- ⭕ TypeScript basics (will learn quickly)
- ⭕ Next.js experience
- ⭕ Redis knowledge
- ⭕ AI API experience

### Will Learn:
- 🎯 TypeScript (1-2 hours)
- 🎯 Next.js API routes
- 🎯 AI agent development
- 🎯 Tool use / function calling
- 🎯 Multi-service integration
- 🎯 CMS integration

---

## 🚀 Quick Start

```bash
# 1. Check prerequisites
node --version  # Should be v18+
npm --version
git --version
redis-cli ping  # Should return PONG

# 2. Create Next.js project
npx create-next-app@latest claimo-agent \
  --typescript \
  --tailwind \
  --app \
  --src-dir

cd claimo-agent

# 3. Install dependencies
npm install @anthropic-ai/sdk @sanity/client redis @skyflowapi/node-sdk react-dropzone

# 4. Set up environment variables
# Create .env.local file (see .env.example)

# 5. Start development
# Terminal 1: Start Redis
redis-server

# Terminal 2: Start Next.js (Frontend + Backend)
npm run dev

# Open http://localhost:3000
```

---

## 📞 Support & Documentation

### Official Docs:
- **Node.js:** https://nodejs.org/docs
- **React:** https://react.dev
- **Express:** https://expressjs.com
- **Redis:** https://redis.io/docs
- **Anthropic:** https://docs.anthropic.com
- **Sanity:** https://www.sanity.io/docs
- **Skyflow:** https://docs.skyflow.com

### Community:
- **Stack Overflow:** For coding questions
- **GitHub Issues:** For library-specific issues
- **Discord/Slack:** For real-time help

---

## ✅ You're Ready!

With this tech stack, you'll build:
- 🤖 AI-powered receipt processing
- 💾 Fast in-memory storage
- 📋 Dynamic policy management
- 🔒 Secure PII handling
- 🎨 Modern Next.js UI with Tailwind CSS
- 📘 Type-safe code with TypeScript
- 🚀 Production-ready architecture
- ⚡ Single project (Frontend + Backend)

**Advantages of Next.js + TypeScript:**
- ✅ Faster development (single project)
- ✅ Type safety (catch errors early)
- ✅ Better IDE support (autocomplete)
- ✅ Easier deployment (one-click Vercel)
- ✅ Modern, professional code
- ✅ Built-in optimizations

**Let's build! 🎉**
