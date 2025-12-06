/**
 * Setup script for RAG system
 * Ingests documents and creates vector store
 */

require('dotenv').config();
const { initializeRAG, reingestDocuments } = require('./utils/rag-engine');

async function setup() {
  console.log('🚀 Power Kids Gym RAG Setup\n');
  console.log('=' .repeat(50));
  console.log('\n');
  
  // Check for API key
  if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'your_openai_api_key_here') {
    console.log('❌ ERROR: OpenAI API key not configured!\n');
    console.log('Please follow these steps:\n');
    console.log('1. Get your API key from: https://platform.openai.com/api-keys');
    console.log('2. Open the .env file in this directory');
    console.log('3. Replace "your_openai_api_key_here" with your actual API key');
    console.log('4. Save the file and run this script again\n');
    process.exit(1);
  }
  
  console.log('✓ OpenAI API key found\n');
  
  // Initialize RAG
  try {
    console.log('Initializing RAG system...\n');
    const chain = await initializeRAG();
    
    if (chain) {
      console.log('\n' + '='.repeat(50));
      console.log('✅ RAG setup complete!\n');
      console.log('You can now start the chatbot with: npm start\n');
      console.log('The chatbot will use RAG to answer questions from your documents.\n');
    } else {
      console.log('\n❌ RAG setup failed. Check the error messages above.\n');
      process.exit(1);
    }
  } catch (error) {
    console.error('\n❌ Setup error:', error.message);
    console.error('\nFull error:', error);
    process.exit(1);
  }
}

// Run setup
setup();
