# 🚀 Next.js + TypeScript Quick Start Guide

## ⚡ Super Fast Setup (5 minutes)

```bash
# 1. Create Next.js project with TypeScript
npx create-next-app@latest claimo-agent \
  --typescript \
  --tailwind \
  --app \
  --src-dir \
  --import-alias "@/*"

cd claimo-agent

# 2. Install all dependencies
npm install @anthropic-ai/sdk @sanity/client redis @skyflowapi/node-sdk react-dropzone

# 3. Create environment file
cat > .env.local << EOF
ANTHROPIC_API_KEY=sk-ant-xxxxx
REDIS_URL=redis://localhost:6379
SANITY_PROJECT_ID=xxxxx
SANITY_DATASET=production
SKYFLOW_VAULT_ID=xxxxx
SKYFLOW_VAULT_URL=https://xxxxx.vault.skyflowapis.com
SKYFLOW_API_KEY=xxxxx
EOF

# 4. Start Redis
redis-server

# 5. Start development (in new terminal)
npm run dev

# Open http://localhost:3000
```

---

## 📁 Project Structure

```
claimo-agent/
├── src/
│   ├── app/
│   │   ├── page.tsx                    # 🎨 Upload UI
│   │   ├── layout.tsx                  # Layout wrapper
│   │   └── api/
│   │       └── process-expense/
│   │           └── route.ts            # 🤖 Agent logic
│   ├── lib/
│   │   ├── anthropic.ts                # Claude setup
│   │   ├── redis.ts                    # Redis setup
│   │   ├── sanity.ts                   # Sanity setup
│   │   └── skyflow.ts                  # Skyflow setup
│   └── types/
│       └── index.ts                    # TypeScript types
├── .env.local                          # API keys
└── package.json
```

---

## 🎯 Key Files to Create

### 1. API Route: `src/app/api/process-expense/route.ts`

```typescript
import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { createClient } from 'redis';
import { createClient as createSanityClient } from '@sanity/client';

// Initialize clients
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
});

const redis = createClient({
  url: process.env.REDIS_URL,
});

const sanity = createSanityClient({
  projectId: process.env.SANITY_PROJECT_ID!,
  dataset: process.env.SANITY_DATASET!,
  useCdn: false,
  apiVersion: '2024-01-01',
});

// Connect Redis
redis.connect();

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('receipt') as File;
    const department = formData.get('department') as string;

    // Convert file to base64
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const base64Image = buffer.toString('base64');

    // Store in Redis
    const expenseId = `exp_${Date.now()}`;
    await redis.set(`receipt:${expenseId}`, base64Image, {
      EX: 3600, // 1 hour expiration
    });

    // Process with Claude Agent
    const response = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 4096,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image',
              source: {
                type: 'base64',
                media_type: file.type,
                data: base64Image,
              },
            },
            {
              type: 'text',
              text: 'Extract expense data from this receipt as JSON.',
            },
          ],
        },
      ],
    });

    // Return results
    return NextResponse.json({
      success: true,
      expenseId,
      data: response,
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Processing failed' },
      { status: 500 }
    );
  }
}
```

### 2. Frontend Page: `src/app/page.tsx`

```typescript
'use client';

import { useState } from 'react';
import { useDropzone } from 'react-dropzone';

export default function Home() {
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const onDrop = async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    setLoading(true);

    const formData = new FormData();
    formData.append('receipt', file);
    formData.append('department', 'engineering');

    try {
      const response = await fetch('/api/process-expense', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      setResult(data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg'],
    },
    maxFiles: 1,
  });

  return (
    <main className="min-h-screen p-8">
      <h1 className="text-4xl font-bold mb-8">Claimo - AI Expense Agent</h1>

      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer
          ${isDragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300'}`}
      >
        <input {...getInputProps()} />
        {isDragActive ? (
          <p>Drop the receipt here...</p>
        ) : (
          <p>Drag & drop a receipt, or click to select</p>
        )}
      </div>

      {loading && <p className="mt-4">Processing...</p>}

      {result && (
        <div className="mt-8 p-4 border rounded">
          <h2 className="text-2xl font-bold mb-4">Results</h2>
          <pre>{JSON.stringify(result, null, 2)}</pre>
        </div>
      )}
    </main>
  );
}
```

### 3. TypeScript Types: `src/types/index.ts`

```typescript
export interface ExpenseData {
  vendor: string;
  amount: number;
  date: string;
  category: string;
  items: string[];
  tax: number;
}

export interface AgentResponse {
  decision: 'APPROVED' | 'REJECTED' | 'NEEDS_REVIEW';
  reasoning: string[];
  expenseData: ExpenseData;
  riskScore: number;
}

export interface Tool {
  name: string;
  description: string;
  input_schema: {
    type: 'object';
    properties: Record<string, any>;
    required: string[];
  };
}
```

### 4. Redis Client: `src/lib/redis.ts`

```typescript
import { createClient } from 'redis';

const redis = createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379',
});

redis.on('error', (err) => console.error('Redis Client Error', err));

// Connect on first use
let isConnected = false;

export async function getRedisClient() {
  if (!isConnected) {
    await redis.connect();
    isConnected = true;
  }
  return redis;
}

export default redis;
```

---

## 🎨 Styling with Tailwind CSS

Tailwind is already configured! Just use utility classes:

```tsx
<div className="bg-blue-500 text-white p-4 rounded-lg shadow-md">
  <h1 className="text-2xl font-bold">Hello Tailwind!</h1>
</div>
```

---

## 🔧 TypeScript Tips

### 1. Type your API responses:

```typescript
interface ApiResponse {
  success: boolean;
  data?: any;
  error?: string;
}

const response: ApiResponse = await fetch('/api/process-expense');
```

### 2. Use interfaces for props:

```typescript
interface UploadZoneProps {
  onUpload: (file: File) => void;
  loading: boolean;
}

export function UploadZone({ onUpload, loading }: UploadZoneProps) {
  // Component code
}
```

### 3. Type environment variables:

```typescript
// src/types/env.d.ts
declare namespace NodeJS {
  interface ProcessEnv {
    ANTHROPIC_API_KEY: string;
    REDIS_URL: string;
    SANITY_PROJECT_ID: string;
    SANITY_DATASET: string;
    SKYFLOW_VAULT_ID: string;
    SKYFLOW_VAULT_URL: string;
    SKYFLOW_API_KEY: string;
  }
}
```

---

## 🚀 Development Workflow

```bash
# Terminal 1: Start Redis
redis-server

# Terminal 2: Start Next.js
npm run dev

# Open browser
open http://localhost:3000
```

---

## 📦 Useful Commands

```bash
# Development
npm run dev          # Start dev server

# Production
npm run build        # Build for production
npm start            # Start production server

# Type checking
npm run type-check   # Check TypeScript errors

# Linting
npm run lint         # Run ESLint
```

---

## 🎯 Advantages of This Stack

### ✅ Single Project
- No separate frontend/backend
- Easier to manage
- Faster development

### ✅ Type Safety
- Catch errors before runtime
- Better IDE autocomplete
- Self-documenting code

### ✅ Built-in Features
- API routes (no Express needed)
- Image optimization
- Server-side rendering
- File-based routing

### ✅ Production Ready
- Optimized builds
- Automatic code splitting
- One-click Vercel deployment

---

## 🐛 Common Issues & Solutions

### Issue: "Module not found"
```bash
# Solution: Install missing dependency
npm install <package-name>
```

### Issue: "Type error in build"
```bash
# Solution: Check TypeScript errors
npm run type-check
```

### Issue: "Redis connection refused"
```bash
# Solution: Start Redis server
redis-server
```

### Issue: "Environment variables not found"
```bash
# Solution: Create .env.local file
# Make sure it's in the root directory
```

---

## 📚 Next Steps

1. ✅ Set up project structure
2. ✅ Create API route for agent
3. ✅ Build upload UI
4. ✅ Integrate all 4 sponsors
5. ✅ Add TypeScript types
6. ✅ Style with Tailwind
7. ✅ Test and deploy

---

## 🎉 You're Ready!

With Next.js + TypeScript, you have:
- ✅ Modern, professional stack
- ✅ Type-safe code
- ✅ Single project architecture
- ✅ Production-ready setup
- ✅ Fast development workflow

**Start building your AI expense agent! 🚀**
