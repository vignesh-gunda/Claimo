/**
 * Test script to check available Anthropic models
 */

const Anthropic = require('@anthropic-ai/sdk');

async function testModels() {
  const client = new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY,
  });

  const modelsToTry = [
    'claude-3-5-sonnet-20241022',
    'claude-3-5-sonnet-20240620',
    'claude-3-5-sonnet-latest',
    'claude-3-5-sonnet',
    'claude-3-sonnet-20240229',
    'claude-3-opus-20240229',
    'claude-3-haiku-20240307',
    'claude-2.1',
    'claude-2.0',
    'claude-instant-1.2',
  ];

  console.log('Testing Anthropic models...\n');

  for (const model of modelsToTry) {
    try {
      console.log(`Testing: ${model}`);
      const response = await client.messages.create({
        model: model,
        max_tokens: 10,
        messages: [
          {
            role: 'user',
            content: 'Hi',
          },
        ],
      });
      console.log(`✅ ${model} - WORKS!\n`);
    } catch (error) {
      if (error.status === 404) {
        console.log(`❌ ${model} - NOT FOUND (404)\n`);
      } else {
        console.log(`❌ ${model} - ERROR: ${error.message}\n`);
      }
    }
  }
}

testModels();
