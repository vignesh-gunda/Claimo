/**
 * Test script to verify upload and processing flow
 */

const fs = require('fs');
const path = require('path');

async function testUploadFlow() {
  console.log('🧪 Testing Upload and Processing Flow...\n');

  // Create a simple test image (1x1 pixel PNG)
  const testImageBase64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  const testImageBuffer = Buffer.from(testImageBase64, 'base64');

  try {
    // Step 1: Test upload endpoint
    console.log('📤 Step 1: Testing upload endpoint...');
    const FormData = require('form-data');
    const form = new FormData();
    form.append('image', testImageBuffer, {
      filename: 'test-receipt.png',
      contentType: 'image/png',
    });
    form.append('userId', 'test-user-123');
    form.append('department', 'Engineering');

    const uploadResponse = await fetch('http://localhost:3002/api/expenses/upload', {
      method: 'POST',
      body: form,
      headers: form.getHeaders(),
    });

    if (!uploadResponse.ok) {
      const error = await uploadResponse.json();
      console.error('❌ Upload failed:', error);
      return;
    }

    const uploadData = await uploadResponse.json();
    console.log('✅ Upload successful:', uploadData);

    // Step 2: Test process endpoint
    console.log('\n🔄 Step 2: Testing process endpoint...');
    const processResponse = await fetch('http://localhost:3002/api/expenses/process', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        expenseId: uploadData.expenseId,
        redisKey: uploadData.redisKey,
        userId: 'test-user-123',
        department: 'Engineering',
      }),
    });

    if (!processResponse.ok) {
      const error = await processResponse.json();
      console.error('❌ Process failed:', error);
      return;
    }

    const processData = await processResponse.json();
    console.log('✅ Process successful:');
    console.log('   Decision:', processData.decision);
    console.log('   Extracted Data:', JSON.stringify(processData.extractedData, null, 2));
    console.log('   Reasoning Steps:', processData.reasoning.length);

    console.log('\n✅ All tests passed!');
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error(error);
  }
}

testUploadFlow();
