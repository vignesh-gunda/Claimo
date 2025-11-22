# 📁 Claimo Project Structure

## 🎯 Overview

This document explains the organization of the Claimo project files and folders.

---

## 📂 Directory Structure

```
claimo-expense-agent/
│
├── 📱 app/                          # Next.js App Directory
│   ├── api/                        # API routes (to be implemented)
│   ├── layout.tsx                  # Root layout
│   ├── page.tsx                    # Home page
│   └── globals.css                 # Global styles
│
├── 🧩 components/                   # React Components
│   └── .gitkeep                    # (Ready for implementation)
│
├── 📚 lib/                          # Core Business Logic
│   └── .gitkeep                    # (Ready for implementation)
│   ├── agent/                      # (To be created) Expense agent
│   ├── tools/                      # (To be created) Agent tools
│   ├── redis/                      # (To be created) Redis client
│   ├── sanity/                     # (To be created) Sanity client
│   └── skyflow/                    # (To be created) Skyflow client
│
├── 🏷️  types/                       # TypeScript Type Definitions
│   └── .gitkeep                    # (Ready for implementation)
│
├── 🧪 __tests__/                    # Test Files
│   └── .gitkeep                    # (Ready for property-based tests)
│
├── 📖 docs/                         # Documentation
│   ├── README.md                   # Documentation index
│   ├── SETUP-COMPLETE.md           # ✅ Setup completion guide
│   ├── CONSOLE-URLS.md             # 🌐 Service console URLs
│   ├── ENV-SETUP-INSTRUCTIONS.md   # 🔑 Environment setup
│   ├── SKYFLOW-SERVICE-ACCOUNT-GUIDE.md  # 🔐 Skyflow guide
│   ├── TECH-STACK.md               # 💻 Technology stack
│   ├── COST-BREAKDOWN.md           # 💰 Cost analysis
│   ├── ProjectIdea.md              # 💡 Original concept
│   └── ...                         # Other documentation
│
├── 🔧 scripts/                      # Utility Scripts
│   ├── README.md                   # Scripts documentation
│   ├── verify-setup.js             # ✅ Verify dependencies
│   ├── test-env.js                 # 🧪 Test environment vars
│   ├── test-skyflow-connection.js  # 🔐 Test Skyflow
│   ├── test-sanity-connection.js   # 📋 Test Sanity
│   ├── setup-local-consoles.sh     # 🚀 Setup local tools
│   └── backend-agent-all-sponsors.js  # 📜 Legacy reference
│
├── 📋 .kiro/specs/                  # Feature Specifications
│   └── claimo-expense-agent/
│       ├── requirements.md         # EARS requirements
│       ├── design.md               # System design
│       └── tasks.md                # Implementation tasks
│
├── 🔒 Configuration Files
│   ├── .env                        # ✅ Environment variables (configured)
│   ├── .env.example                # 📝 Environment template
│   ├── .gitignore                  # 🚫 Git ignore rules
│   ├── credentials.json            # 🔐 Skyflow credentials (gitignored)
│   ├── package.json                # 📦 Dependencies
│   ├── tsconfig.json               # ⚙️  TypeScript config
│   ├── tailwind.config.ts          # 🎨 Tailwind config
│   ├── next.config.js              # ⚙️  Next.js config
│   └── postcss.config.js           # ⚙️  PostCSS config
│
├── 📄 Root Documentation
│   ├── README.md                   # Main project README
│   └── PROJECT-STRUCTURE.md        # This file
│
└── 🏗️  Build Artifacts (gitignored)
    ├── node_modules/               # Dependencies
    ├── .next/                      # Next.js build
    └── tsconfig.tsbuildinfo        # TypeScript cache
```

---

## 📚 Documentation Organization

### **docs/ folder contains:**

| Category | Files |
|----------|-------|
| **Setup Guides** | SETUP-COMPLETE.md, ENV-SETUP-INSTRUCTIONS.md, WHAT-TO-FILL.md |
| **Service Guides** | SKYFLOW-SERVICE-ACCOUNT-GUIDE.md, CONSOLE-URLS.md |
| **Technical Docs** | TECH-STACK.md, NEXTJS-TYPESCRIPT-QUICKSTART.md |
| **Planning** | ProjectIdea.md, SIMPLIFIED-MVP.md, COST-BREAKDOWN.md |

**Quick Access:** See [docs/README.md](docs/README.md) for full documentation index.

---

## 🔧 Scripts Organization

### **scripts/ folder contains:**

| Type | Files |
|------|-------|
| **Verification** | verify-setup.js, test-env.js |
| **Service Tests** | test-skyflow-connection.js, test-sanity-connection.js |
| **Setup Tools** | setup-local-consoles.sh |
| **Reference** | backend-agent-all-sponsors.js |

**Quick Access:** See [scripts/README.md](scripts/README.md) for usage instructions.

---

## 🎯 Implementation Folders

### **Ready for Development:**

| Folder | Purpose | Status |
|--------|---------|--------|
| `lib/` | Core business logic | ⏳ Ready |
| `components/` | React components | ⏳ Ready |
| `types/` | TypeScript types | ⏳ Ready |
| `__tests__/` | Test files | ⏳ Ready |
| `app/api/` | API routes | ⏳ Ready |

---

## 🔐 Security Files

### **Gitignored (Never Commit):**
- `.env` - Environment variables with API keys
- `credentials.json` - Skyflow service account credentials
- `node_modules/` - Dependencies
- `.next/` - Build artifacts

### **Safe to Commit:**
- `.env.example` - Template without secrets
- All files in `docs/` and `scripts/`
- Source code in `app/`, `lib/`, `components/`, `types/`

---

## 🚀 Quick Navigation

### **"I want to..."**

| Goal | Location |
|------|----------|
| Start development | `npm run dev` → http://localhost:3000 |
| Read setup guide | [docs/SETUP-COMPLETE.md](docs/SETUP-COMPLETE.md) |
| Test my setup | `node scripts/verify-setup.js` |
| Find console URLs | [docs/CONSOLE-URLS.md](docs/CONSOLE-URLS.md) |
| See requirements | [.kiro/specs/claimo-expense-agent/requirements.md](.kiro/specs/claimo-expense-agent/requirements.md) |
| View tasks | [.kiro/specs/claimo-expense-agent/tasks.md](.kiro/specs/claimo-expense-agent/tasks.md) |
| Understand tech stack | [docs/TECH-STACK.md](docs/TECH-STACK.md) |

---

## 📊 File Count Summary

| Category | Count | Status |
|----------|-------|--------|
| Documentation | 15+ files | ✅ Organized in `docs/` |
| Scripts | 6 files | ✅ Organized in `scripts/` |
| Config Files | 10 files | ✅ In root |
| Source Code | Ready | ⏳ To be implemented |
| Specifications | 3 files | ✅ In `.kiro/specs/` |

---

## 🎨 Folder Naming Conventions

- **Lowercase with hyphens:** `claimo-expense-agent/`
- **PascalCase for components:** `ExpenseForm.tsx`
- **camelCase for utilities:** `validatePolicy.ts`
- **UPPERCASE for docs:** `README.md`, `SETUP-COMPLETE.md`
- **kebab-case for scripts:** `test-env.js`, `setup-local-consoles.sh`

---

## 🔄 Recent Changes

**Organized on:** November 21, 2025

**Changes made:**
1. ✅ Created `docs/` folder for all documentation
2. ✅ Created `scripts/` folder for utility scripts
3. ✅ Moved 15+ documentation files to `docs/`
4. ✅ Moved 6 utility scripts to `scripts/`
5. ✅ Created README files in both folders
6. ✅ Updated main README with new structure

---

## 📝 Maintenance

### **Adding New Files:**

| File Type | Location |
|-----------|----------|
| Documentation | `docs/` |
| Utility scripts | `scripts/` |
| React components | `components/` |
| Business logic | `lib/` |
| Type definitions | `types/` |
| Tests | `__tests__/` |
| API routes | `app/api/` |

### **Updating Structure:**
1. Update this file (PROJECT-STRUCTURE.md)
2. Update relevant README files
3. Update .gitignore if needed

---

**Last Updated:** November 21, 2025  
**Status:** ✅ Organized and ready for development
