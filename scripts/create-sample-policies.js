/**
 * Create sample expense policies in Sanity CMS
 */

// Load environment variables
require('dotenv').config();

const { createClient } = require('@sanity/client');

const client = createClient({
  projectId: process.env.SANITY_PROJECT_ID,
  dataset: process.env.SANITY_DATASET,
  apiVersion: '2024-01-01',
  useCdn: false,
  token: process.env.SANITY_TOKEN, // You'll need a write token
});

const samplePolicies = [
  {
    _type: 'expensePolicy',
    department: 'Engineering',
    category: 'Meals & Entertainment',
    limit: 100,
    autoApproveThreshold: 75,
    requiresJustification: false,
    requiredFields: ['vendor', 'date', 'totalAmount'],
    allowed: true,
    version: 1,
    effectiveDate: new Date().toISOString(),
  },
  {
    _type: 'expensePolicy',
    department: 'Engineering',
    category: 'Travel',
    limit: 500,
    autoApproveThreshold: 300,
    requiresJustification: true,
    requiredFields: ['vendor', 'date', 'totalAmount'],
    allowed: true,
    version: 1,
    effectiveDate: new Date().toISOString(),
  },
  {
    _type: 'expensePolicy',
    department: 'Engineering',
    category: 'Office Supplies',
    limit: 200,
    autoApproveThreshold: 150,
    requiresJustification: false,
    requiredFields: ['vendor', 'date', 'totalAmount'],
    allowed: true,
    version: 1,
    effectiveDate: new Date().toISOString(),
  },
  {
    _type: 'expensePolicy',
    department: 'Engineering',
    category: 'Personal Care',
    limit: 50,
    autoApproveThreshold: 30,
    requiresJustification: false,
    requiredFields: ['vendor', 'date', 'totalAmount'],
    allowed: true,
    version: 1,
    effectiveDate: new Date().toISOString(),
  },
  {
    _type: 'expensePolicy',
    department: 'Engineering',
    category: 'Other',
    limit: 100,
    autoApproveThreshold: 50,
    requiresJustification: true,
    requiredFields: ['vendor', 'date', 'totalAmount'],
    allowed: true,
    version: 1,
    effectiveDate: new Date().toISOString(),
  },
  // Fallback policies for all departments
  {
    _type: 'expensePolicy',
    department: 'All',
    category: 'Meals & Entertainment',
    limit: 75,
    autoApproveThreshold: 50,
    requiresJustification: false,
    requiredFields: ['vendor', 'date', 'totalAmount'],
    allowed: true,
    version: 1,
    effectiveDate: new Date().toISOString(),
  },
  {
    _type: 'expensePolicy',
    department: 'All',
    category: 'Travel',
    limit: 400,
    autoApproveThreshold: 250,
    requiresJustification: true,
    requiredFields: ['vendor', 'date', 'totalAmount'],
    allowed: true,
    version: 1,
    effectiveDate: new Date().toISOString(),
  },
  {
    _type: 'expensePolicy',
    department: 'All',
    category: 'Office Supplies',
    limit: 150,
    autoApproveThreshold: 100,
    requiresJustification: false,
    requiredFields: ['vendor', 'date', 'totalAmount'],
    allowed: true,
    version: 1,
    effectiveDate: new Date().toISOString(),
  },
  {
    _type: 'expensePolicy',
    department: 'All',
    category: 'Personal Care',
    limit: 40,
    autoApproveThreshold: 25,
    requiresJustification: false,
    requiredFields: ['vendor', 'date', 'totalAmount'],
    allowed: true,
    version: 1,
    effectiveDate: new Date().toISOString(),
  },
  {
    _type: 'expensePolicy',
    department: 'All',
    category: 'Other',
    limit: 75,
    autoApproveThreshold: 40,
    requiresJustification: true,
    requiredFields: ['vendor', 'date', 'totalAmount'],
    allowed: true,
    version: 1,
    effectiveDate: new Date().toISOString(),
  },
];

async function createPolicies() {
  console.log('🚀 Creating sample expense policies in Sanity CMS...\n');

  try {
    // Check if policies already exist
    const existingPolicies = await client.fetch('*[_type == "expensePolicy"]');
    
    if (existingPolicies.length > 0) {
      console.log(`⚠️  Found ${existingPolicies.length} existing policies.`);
      console.log('Do you want to delete them and create new ones? (This script will skip creation)\n');
      console.log('Existing policies:');
      existingPolicies.forEach(p => {
        console.log(`  - ${p.department} / ${p.category}: $${p.limit} limit`);
      });
      console.log('\n✅ Policies already exist. Skipping creation.');
      return;
    }

    // Create all policies
    for (const policy of samplePolicies) {
      const created = await client.create(policy);
      console.log(`✅ Created: ${policy.department} / ${policy.category} (Limit: $${policy.limit})`);
    }

    console.log(`\n🎉 Successfully created ${samplePolicies.length} expense policies!`);
    console.log('\nYou can now:');
    console.log('1. Upload receipts in the app');
    console.log('2. View/edit policies at: https://claimo.sanity.studio');
    console.log('3. Customize limits and thresholds as needed');
    
  } catch (error) {
    console.error('❌ Error creating policies:', error.message);
    
    if (error.message.includes('token')) {
      console.log('\n⚠️  You need a Sanity write token!');
      console.log('\nSteps to get a token:');
      console.log('1. Go to: https://sanity.io/manage');
      console.log('2. Select your project');
      console.log('3. Go to: API → Tokens');
      console.log('4. Create a new token with "Editor" permissions');
      console.log('5. Add to .env file: SANITY_TOKEN=your-token-here');
      console.log('6. Run this script again');
    }
  }
}

createPolicies();
