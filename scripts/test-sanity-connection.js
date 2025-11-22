#!/usr/bin/env node

/**
 * Test Sanity CMS connection
 */

require('dotenv').config();
const { createClient } = require('@sanity/client');

async function testSanity() {
  console.log('🔍 Testing Sanity CMS Connection...\n');
  
  // Check environment variables
  console.log('📋 Environment Variables:');
  console.log('  Project ID:', process.env.SANITY_PROJECT_ID ? '✅' : '❌');
  console.log('  Dataset:', process.env.SANITY_DATASET ? '✅' : '❌');
  
  if (!process.env.SANITY_PROJECT_ID || !process.env.SANITY_DATASET) {
    console.log('\n❌ Missing Sanity credentials in .env');
    return;
  }
  
  console.log('\n📊 Configuration:');
  console.log('  Project ID:', process.env.SANITY_PROJECT_ID);
  console.log('  Dataset:', process.env.SANITY_DATASET);
  
  try {
    // Create Sanity client
    const client = createClient({
      projectId: process.env.SANITY_PROJECT_ID,
      dataset: process.env.SANITY_DATASET,
      useCdn: false,
      apiVersion: '2024-01-01',
    });
    
    console.log('\n🔌 Testing connection...');
    
    // Try to fetch datasets (this will work even without data)
    const query = '*[_type == "sanity.imageAsset"][0]';
    await client.fetch(query);
    
    console.log('✅ Connection successful!');
    console.log('\n🎯 Sanity CMS is ready to use!');
    console.log('   - Project ID is valid');
    console.log('   - Dataset exists and is accessible');
    console.log('   - You can now create schemas and documents');
    
  } catch (error) {
    console.log('❌ Connection failed');
    console.log('\n🔍 Error details:');
    console.log('  ', error.message);
    
    if (error.message.includes('Dataset')) {
      console.log('\n💡 Possible issues:');
      console.log('   1. Dataset name might be wrong');
      console.log('   2. Dataset might not exist in your project');
      console.log('   3. Check: https://www.sanity.io/manage');
      console.log('      → Select your project');
      console.log('      → Go to Settings → Datasets');
      console.log('      → Verify the dataset name');
    } else if (error.message.includes('Project')) {
      console.log('\n💡 Possible issues:');
      console.log('   1. Project ID might be wrong');
      console.log('   2. Check: https://www.sanity.io/manage');
      console.log('      → Find your project');
      console.log('      → Copy the correct Project ID');
    }
  }
  
  console.log('\n' + '='.repeat(60));
}

testSanity();
