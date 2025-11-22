/**
 * Verify policies in Sanity CMS
 */

require('dotenv').config();
const { createClient } = require('@sanity/client');

const client = createClient({
  projectId: process.env.SANITY_PROJECT_ID,
  dataset: process.env.SANITY_DATASET,
  apiVersion: '2024-01-01',
  useCdn: false,
  token: process.env.SANITY_TOKEN,
});

async function verifyPolicies() {
  console.log('🔍 Checking policies in Sanity CMS...\n');

  try {
    const policies = await client.fetch('*[_type == "expensePolicy"] | order(department asc, category asc)');
    
    console.log(`✅ Found ${policies.length} policies:\n`);
    
    policies.forEach(p => {
      console.log(`📋 ${p.department} / ${p.category}`);
      console.log(`   Limit: $${p.limit} | Auto-approve: $${p.autoApproveThreshold}`);
      console.log(`   Justification required: ${p.requiresJustification ? 'Yes' : 'No'}\n`);
    });
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

verifyPolicies();
