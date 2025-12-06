/**
 * RAG Engine for Power Kids Gym Chatbot
 * Uses LangChain + HNSWLib + OpenAI Embeddings
 */

const { OpenAI } = require('@langchain/openai');
const { OpenAIEmbeddings } = require('@langchain/openai');
const { HNSWLib } = require('@langchain/community/vectorstores/hnswlib');
const { RecursiveCharacterTextSplitter } = require('langchain/text_splitter');
const { RetrievalQAChain } = require('langchain/chains');
const { PromptTemplate } = require('@langchain/core/prompts');
const fs = require('fs');
const path = require('path');

// Paths
const DOCUMENTS_DIR = path.join(__dirname, '..', 'documents');
const VECTORSTORE_DIR = path.join(__dirname, '..', 'data', 'vectorstore');

let ragChain = null;

/**
 * Initialize RAG system
 */
async function initializeRAG() {
  try {
    console.log('🔧 Initializing RAG system...');
    
    // Check for OpenAI API key
    if (!process.env.OPENAI_API_KEY) {
      console.log('⚠️  No OPENAI_API_KEY found. RAG disabled.');
      return null;
    }
    
    // Initialize embeddings
    const embeddings = new OpenAIEmbeddings({
      openAIApiKey: process.env.OPENAI_API_KEY,
      modelName: 'text-embedding-3-small'
    });
    
    // Check if vector store exists
    let vectorStore;
    if (fs.existsSync(VECTORSTORE_DIR)) {
      console.log('  Loading existing vector store...');
      vectorStore = await HNSWLib.load(VECTORSTORE_DIR, embeddings);
      console.log('  ✓ Vector store loaded');
    } else {
      console.log('  Creating new vector store...');
      vectorStore = await ingestDocuments(embeddings);
      console.log('  ✓ Vector store created');
    }
    
    // Initialize LLM
    const llm = new OpenAI({
      openAIApiKey: process.env.OPENAI_API_KEY,
      modelName: 'gpt-3.5-turbo',
      temperature: 0.7
    });
    
    // Create custom prompt
    const promptTemplate = `You are a helpful assistant for Power Kids Gym, a children's gymnastics center in Singapore.

Use the following context to answer the question. If you don't know the answer based on the context, say "I don't have that information, but you can contact us at +65 9157 0864 for more details."

Be friendly, concise, and helpful. Always mention relevant contact information when appropriate.

IMPORTANT INSTRUCTIONS:
- When user asks about "week" or "weekdays", interpret it as Monday through Friday
- When user asks about "weekend", interpret it as Saturday and Sunday
- When user asks about specific days, list the information for each day separately
- Always format schedules clearly with day names and times

Context: {context}

Question: {question}

Answer:`;

    const prompt = new PromptTemplate({
      template: promptTemplate,
      inputVariables: ['context', 'question']
    });
    
    // Create retrieval chain
    ragChain = RetrievalQAChain.fromLLM(
      llm,
      vectorStore.asRetriever(3), // Retrieve top 3 relevant chunks
      {
        prompt: prompt,
        returnSourceDocuments: false
      }
    );
    
    console.log('✓ RAG system ready\n');
    return ragChain;
    
  } catch (error) {
    console.error('❌ RAG initialization error:', error.message);
    return null;
  }
}

/**
 * Ingest documents and create vector store
 */
async function ingestDocuments(embeddings) {
  console.log('  📚 Ingesting documents...');
  
  // Read all markdown files
  const files = fs.readdirSync(DOCUMENTS_DIR)
    .filter(file => file.endsWith('.md'));
  
  if (files.length === 0) {
    throw new Error('No documents found in documents directory');
  }
  
  console.log(`  Found ${files.length} documents`);
  
  // Load and split documents
  const textSplitter = new RecursiveCharacterTextSplitter({
    chunkSize: 1000,
    chunkOverlap: 200
  });
  
  let allChunks = [];
  
  for (const file of files) {
    const filePath = path.join(DOCUMENTS_DIR, file);
    const content = fs.readFileSync(filePath, 'utf-8');
    
    const chunks = await textSplitter.createDocuments(
      [content],
      [{ source: file }]
    );
    
    allChunks = allChunks.concat(chunks);
    console.log(`    ✓ ${file}: ${chunks.length} chunks`);
  }
  
  console.log(`  Total chunks: ${allChunks.length}`);
  
  // Create vector store
  console.log('  Creating embeddings...');
  const vectorStore = await HNSWLib.fromDocuments(allChunks, embeddings);
  
  // Save vector store
  await vectorStore.save(VECTORSTORE_DIR);
  console.log(`  ✓ Vector store saved to ${VECTORSTORE_DIR}`);
  
  return vectorStore;
}

/**
 * Query RAG system
 */
async function queryRAG(chain, question) {
  if (!chain) {
    return {
      answer: null,
      confidence: 'none'
    };
  }
  
  try {
    const result = await chain.call({
      query: question
    });
    
    // Determine confidence based on answer
    const answer = result.text;
    const lowerAnswer = answer.toLowerCase();
    let confidence = 'high'; // Default to high confidence
    
    // Low confidence indicators
    if (lowerAnswer.includes("i don't have") || 
        lowerAnswer.includes("i'm not sure") ||
        lowerAnswer.includes("i don't know") ||
        (lowerAnswer.includes("contact us") && answer.length < 100)) {
      confidence = 'low';
    }
    // Medium confidence indicators  
    else if (answer.length < 50 || lowerAnswer.includes("might") || lowerAnswer.includes("possibly")) {
      confidence = 'medium';
    }
    // High confidence: detailed answers with specific information
    else if (answer.length > 80 || lowerAnswer.match(/\d+/) || lowerAnswer.includes("monday") || lowerAnswer.includes("tuesday")) {
      confidence = 'high';
    }
    
    return {
      answer: answer,
      confidence: confidence
    };
    
  } catch (error) {
    console.error('  ⚠️  RAG query error:', error.message);
    return {
      answer: null,
      confidence: 'none'
    };
  }
}

/**
 * Reingest documents (for updates)
 */
async function reingestDocuments() {
  try {
    console.log('🔄 Reingesting documents...');
    
    // Delete existing vector store
    if (fs.existsSync(VECTORSTORE_DIR)) {
      fs.rmSync(VECTORSTORE_DIR, { recursive: true });
    }
    
    // Reinitialize
    const chain = await initializeRAG();
    console.log('✓ Documents reingested\n');
    
    return chain;
  } catch (error) {
    console.error('❌ Reingest error:', error.message);
    return null;
  }
}

module.exports = {
  initializeRAG,
  queryRAG,
  reingestDocuments
};
