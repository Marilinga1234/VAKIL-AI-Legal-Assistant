// @ts-nocheck
// TODO: Remove @ts-nocheck and fix errors
"use server";

import { categorizeLegalQuery, CategorizeLegalQueryOutput } from '@/ai/flows/categorize-legal-query';
import { generateLegalExplanation, GenerateLegalExplanationOutput } from '@/ai/flows/generate-legal-explanation';

export interface ProcessedQueryOutput {
  category: string | null;
  confidence?: number;
  explanation: string | null;
  justification: string | null;
  retrievedContextUsed?: boolean; // Added to indicate if RAG was effectively used
  error?: string;
}

export async function processUserQuery(query: string): Promise<ProcessedQueryOutput> {
  try {
    // Step 1: Categorize the query
    let categoryResult: CategorizeLegalQueryOutput;
    try {
      categoryResult = await categorizeLegalQuery({ query });
    } catch (e: any) {
      console.error("Error in categorizeLegalQuery:", e);
      // If categorization fails, proceed with 'Other' category or handle as critical error
      categoryResult = { category: 'Other', confidence: 0.5 };
      // return { category: null, explanation: null, justification: null, error: `Failed to categorize query: ${e.message}` };
    }
    
    const userRole = 'citizen'; // Hardcoded as per current scope

    // Step 2: Generate explanation using RAG and GNN-enhanced context (derived within the flow)
    let explanationResult: GenerateLegalExplanationOutput;
    try {
      // The `legalContext` is no longer passed here; it's derived within the `generateLegalExplanationFlow`.
      explanationResult = await generateLegalExplanation({ 
        query, 
        userRole,
      });
    } catch (e: any) {
      console.error("Error in generateLegalExplanation:", e);
      return { 
        category: categoryResult.category, 
        confidence: categoryResult.confidence,
        explanation: null, 
        justification: null, 
        retrievedContextUsed: false,
        error: `Failed to generate explanation: ${e.message}` 
      };
    }

    return {
      category: categoryResult.category,
      confidence: categoryResult.confidence,
      explanation: explanationResult.explanation,
      justification: explanationResult.justification,
      retrievedContextUsed: explanationResult.retrievedContextUsed,
    };

  } catch (error: any) {
    console.error("Error processing user query:", error);
    return { 
      category: null, 
      explanation: null, 
      justification: null,
      retrievedContextUsed: false,
      error: error.message || "An unexpected error occurred." 
    };
  }
}