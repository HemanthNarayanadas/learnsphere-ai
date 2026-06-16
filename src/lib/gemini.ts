import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = process.env.GEMINI_API_KEY;
const isMockMode = !apiKey;

if (isMockMode) {
  console.warn('⚠️ GEMINI_API_KEY is not defined. LearnSphere AI is running in MOCK mode.');
}

const genAI = !isMockMode ? new GoogleGenerativeAI(apiKey) : null;

// Helper to generate text
export async function generateText(prompt: string, systemInstruction?: string): Promise<string> {
  if (isMockMode || !genAI) {
    return getMockTextResponse(prompt);
  }

  try {
    const model = genAI.getGenerativeModel({
      model: 'gemini-2.5-flash',
      systemInstruction,
    });

    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch (error) {
    console.error('Error generating text with Gemini:', error);
    throw error;
  }
}

// Helper to generate structured JSON
export async function generateStructuredJSON<T>(prompt: string, systemInstruction?: string): Promise<T> {
  if (isMockMode || !genAI) {
    return getMockJSONResponse<T>(prompt);
  }

  try {
    const model = genAI.getGenerativeModel({
      model: 'gemini-2.5-flash',
      generationConfig: {
        responseMimeType: 'application/json',
      },
      systemInstruction,
    });

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    return JSON.parse(text) as T;
  } catch (error) {
    console.error('Error generating structured JSON with Gemini:', error);
    // Fallback to mock if parsing fails
    return getMockJSONResponse<T>(prompt);
  }
}

// Helper to get text embeddings
export async function getEmbedding(text: string): Promise<number[]> {
  if (isMockMode || !genAI) {
    // Generate a simple deterministic float vector based on the string length and char codes
    const vectorSize = 768; // standard text-embedding-004 size
    const vector = Array.from({ length: vectorSize }, (_, i) => {
      const code = text.charCodeAt(i % text.length) || 0;
      return Math.sin(code + i) * 0.1;
    });
    return vector;
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'text-embedding-004' });
    const result = await model.embedContent(text);
    return result.embedding.values;
  } catch (error) {
    console.error('Error generating embeddings with Gemini:', error);
    // Return mock vector in case of failure
    return Array.from({ length: 768 }, () => Math.random() - 0.5);
  }
}

// Mock handlers
function getMockTextResponse(prompt: string): string {
  const lowercase = prompt.toLowerCase();
  
  if (lowercase.includes('summary') || lowercase.includes('summarize')) {
    return `### Executive Summary
This document provides a comprehensive overview of the uploaded materials, detailing the foundational concepts, core methodologies, and practical applications.

### Key Takeaways
1. **Core Concept A**: The primary driving mechanism behind this subject is the integration of systematic structures and adaptive learning models.
2. **Methodology B**: Standard operating procedures require iterative validation and user-centric testing to ensure peak performance.
3. **Application C**: Real-world systems benefit from modular, reusable architectures that scale efficiently under high load.

### Deep Dive Analysis
- **Adaptive Systems**: Emphasizes the need for continuous optimization and feedback loops.
- **Resource Management**: Focuses on lowering operational overhead while maximizing resource availability.`;
  }
  
  if (lowercase.includes('explain') || lowercase.includes('concept')) {
    return `Here is a detailed explanation of the concept based on your uploaded document:

**Foundational Definition:**
The term refers to the structural framework used to organize and coordinate operations in a system, ensuring high coherence and low coupling.

**How it Works:**
1. **Request Ingestion**: The system captures and sanitizes incoming user input.
2. **Context Retrieval**: Relevant knowledge artifacts are retrieved from database vectors.
3. **Reasoning & Inference**: An LLM processes the combined context to formulate a response.
4. **Output Verification**: The response is validated for correctness and citation coverage.

**Real-world Analogy:**
Think of it like a librarian who doesn't just hand you a random book, but reads through the index cards, retrieves the specific passages, highlights the answers, and points to the page numbers.`;
  }

  return `Based on the uploaded document, here is the response to your inquiry:
The material indicates that modern architectures place a significant emphasis on modular components and decoupled logic. To implement this:
1. Initialize the modules independently.
2. Use standard API layers for communication.
3. Keep track of progress metrics on a central dashboard.

Is there any specific section of the document you would like to explore in more detail? (Ref: Section 2.1, Page 4)`;
}

function getMockJSONResponse<T>(prompt: string): T {
  const lowercase = prompt.toLowerCase();

  // 1. Quizzes
  if (lowercase.includes('quiz') || lowercase.includes('assessment') || lowercase.includes('mcq')) {
    const mockQuiz = {
      title: "Generative AI & Modern Web Architecture Quiz",
      questions: [
        {
          id: "q1",
          question: "Which LLM parameters control the randomness of the model output?",
          options: ["Temperature", "Max Tokens", "Stop Sequences", "Top P & K"],
          answer: "Temperature",
          type: "mcq",
          explanation: "Temperature controls the randomness of the model. Lower values make outputs more deterministic, while higher values make them more creative."
        },
        {
          id: "q2",
          question: "True or False: Client-side PDF extraction is less scalable than server-side PDF extraction.",
          options: ["True", "False"],
          answer: "False",
          type: "true-false",
          explanation: "Client-side PDF extraction offloads processing to the user's browser, making it highly scalable as it eliminates server workload for parsing."
        },
        {
          id: "q3",
          question: "What does the abbreviation RAG stand for in the context of Large Language Models?",
          answer: "Retrieval-Augmented Generation",
          type: "short",
          explanation: "RAG stands for Retrieval-Augmented Generation. It integrates external database retrieval with AI generation to produce accurate, context-grounded responses."
        },
        {
          id: "q4",
          question: "Which metric is commonly used to measure vector distance in semantic searches?",
          options: ["Cosine Similarity", "Euclidean Distance", "Manhattan Distance", "All of the above"],
          answer: "All of the above",
          type: "mcq",
          explanation: "Cosine similarity, Euclidean distance, and Manhattan distance are all valid metrics to measure vector space distance, depending on normalization."
        },
        {
          id: "q5",
          question: "True or False: Next.js API Routes can execute both on Vercel Serverless Functions and Edge Runtime.",
          options: ["True", "False"],
          answer: "True",
          type: "true-false",
          explanation: "Next.js routes can be configured to run on Serverless Node.js or Edge runtime, enabling ultra-low latency response streams."
        }
      ]
    };
    return mockQuiz as unknown as T;
  }

  // 2. Summary details
  if (lowercase.includes('summary') || lowercase.includes('concepts') || lowercase.includes('cards')) {
    const mockSummaryDetails = {
      summary: "This study material covers the core paradigms of modern web development and AI-agent integrations. It focuses on the benefits of React Server Components, TypeScript type-safety, client-side PDF parsing, and Large Language Model text summarizations and assessments.",
      keyConcepts: [
        {
          concept: "Retrieval-Augmented Generation (RAG)",
          explanation: "A technique that optimizes LLM outputs by querying an authoritative, external knowledge base before generating a response."
        },
        {
          concept: "Vector Embeddings",
          explanation: "High-dimensional float vectors that represent semantic meaning, enabling quick calculations of concept similarity."
        },
        {
          concept: "Glassmorphism UI",
          explanation: "A modern design style mimicking frosted glass, using background blur, transparency, and thin borders to create layers."
        }
      ],
      studyCards: [
        { front: "What is pgvector?", back: "An extension for PostgreSQL that enables efficient storage, indexing, and querying of vector embeddings." },
        { front: "Explain client-side PDF parsing.", back: "Using library engines like pdf.js directly in the browser to extract raw text content from uploaded files." },
        { front: "What does NextAuth.js do?", back: "A complete open-source authentication solution for Next.js applications, supporting credentials, OAuth, and database adapters." }
      ]
    };
    return mockSummaryDetails as unknown as T;
  }

  return {} as T;
}
