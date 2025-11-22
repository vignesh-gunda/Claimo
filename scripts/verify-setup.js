#!/usr/bin/env node

/**
 * Verification script to check if all dependencies are properly installed
 */

console.log('🔍 Verifying Claimo setup...\n');

const checks = [];

// Check 1: Anthropic SDK
try {
  const Anthropic = require('@anthropic-ai/sdk');
  const pkg = require('../node_modules/@anthropic-ai/sdk/package.json');
  checks.push({ name: 'Anthropic SDK', status: '✅', version: pkg.version });
} catch (e) {
  checks.push({ name: 'Anthropic SDK', status: '❌', error: e.message });
}

// Check 2: Redis
try {
  require('redis');
  checks.push({ name: 'Redis Client', status: '✅', version: require('redis/package.json').version });
} catch (e) {
  checks.push({ name: 'Redis Client', status: '❌', error: e.message });
}

// Check 3: Sanity
try {
  require('@sanity/client');
  checks.push({ name: 'Sanity Client', status: '✅', version: require('@sanity/client/package.json').version });
} catch (e) {
  checks.push({ name: 'Sanity Client', status: '❌', error: e.message });
}

// Check 4: Skyflow
try {
  require('skyflow-node');
  checks.push({ name: 'Skyflow SDK', status: '✅', version: require('skyflow-node/package.json').version });
} catch (e) {
  checks.push({ name: 'Skyflow SDK', status: '❌', error: e.message });
}

// Check 5: Next.js
try {
  require('next');
  checks.push({ name: 'Next.js', status: '✅', version: require('next/package.json').version });
} catch (e) {
  checks.push({ name: 'Next.js', status: '❌', error: e.message });
}

// Check 6: React
try {
  require('react');
  checks.push({ name: 'React', status: '✅', version: require('react/package.json').version });
} catch (e) {
  checks.push({ name: 'React', status: '❌', error: e.message });
}

// Check 7: fast-check
try {
  require('fast-check');
  checks.push({ name: 'fast-check (PBT)', status: '✅', version: require('fast-check/package.json').version });
} catch (e) {
  checks.push({ name: 'fast-check (PBT)', status: '❌', error: e.message });
}

// Check 8: TypeScript
try {
  require('typescript');
  checks.push({ name: 'TypeScript', status: '✅', version: require('typescript/package.json').version });
} catch (e) {
  checks.push({ name: 'TypeScript', status: '❌', error: e.message });
}

// Print results
console.log('📦 Dependency Check:\n');
checks.forEach(check => {
  if (check.status === '✅') {
    console.log(`${check.status} ${check.name.padEnd(25)} v${check.version}`);
  } else {
    console.log(`${check.status} ${check.name.padEnd(25)} ${check.error}`);
  }
});

const allPassed = checks.every(check => check.status === '✅');

console.log('\n' + '='.repeat(60));

if (allPassed) {
  console.log('✅ All dependencies installed correctly!');
  console.log('\n🚀 Next steps:');
  console.log('   1. Copy .env.example to .env');
  console.log('   2. Fill in your API keys');
  console.log('   3. Run: npm run dev');
  console.log('   4. Open: http://localhost:3000');
  process.exit(0);
} else {
  console.log('❌ Some dependencies are missing or broken');
  console.log('   Run: npm install');
  process.exit(1);
}
