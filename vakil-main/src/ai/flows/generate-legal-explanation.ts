'use server';

/**
 * @fileOverview A legal explanation generation AI agent.
 * This flow implements a Retrieval-Augmented Generation (RAG) pattern.
 * It first retrieves relevant legal documents and then (conceptually) uses
 * GNN-enhanced context to generate an explanation.
 *
 * - generateLegalExplanation - A function that handles the generation of legal explanations.
 * - GenerateLegalExplanationInput - The input type for the generateLegalExplanation function.
 * - GenerateLegalExplanationOutput - The return type for the generateLegalExplanation function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { retrieveSimilarDocuments, enhanceContextWithGNN } from '@/services/legal-knowledge-base-service';

// Input schema no longer needs `legalContext` as it will be derived within the flow.
const GenerateLegalExplanationInputSchema = z.object({
  query: z.string().describe('The legal query from the user.'),
  userRole: z.enum(['citizen', 'lawyer', 'judge']).describe('The role of the user making the query.'),
});
export type GenerateLegalExplanationInput = z.infer<typeof GenerateLegalExplanationInputSchema>;

const GenerateLegalExplanationOutputSchema = z.object({
  explanation: z.string().describe('The generated legal explanation.'),
  justification: z.string().optional().describe('Justification for the explanation based on retrieved and GNN-enhanced legal context.'),
  retrievedContextUsed: z.boolean().describe('Whether retrieved context was used in generation.')
});
export type GenerateLegalExplanationOutput = z.infer<typeof GenerateLegalExplanationOutputSchema>;

export async function generateLegalExplanation(input: GenerateLegalExplanationInput): Promise<GenerateLegalExplanationOutput> {
  return generateLegalExplanationFlow(input);
}

const generateLegalExplanationPrompt = ai.definePrompt({
  name: 'generateLegalExplanationPrompt',
  // The prompt input now includes the derived legalContext.
  input: { schema: GenerateLegalExplanationInputSchema.extend({ legalContext: z.string().optional() }) },
  output: { schema: GenerateLegalExplanationOutputSchema },
  prompt: `You are VAKIL, a virtual legal assistant specializing in Indian law. You are assisting a user with the role of {{{userRole}}}.

User Query: {{{query}}}

Generate a concise and easy-to-understand explanation of the legal concepts and procedures related to the user's query.

{{#if legalContext}}
Based on the following retrieved and GNN-enhanced legal context, provide your explanation and justify it:
Legal Context:
{{{legalContext}}}

Justify your explanation based on this provided legal context.
{{else}}
Provide an explanation based on your general knowledge.
{{/if}}
`,
});

const generateLegalExplanationFlow = ai.defineFlow(
  {
    name: 'generateLegalExplanationFlow',
    inputSchema: GenerateLegalExplanationInputSchema,
    outputSchema: GenerateLegalExplanationOutputSchema,
  },
  async (input) => {
    // RAG Step 1: Retrieve relevant documents.
    // In a real system, this would involve fetching from a vector database populated by scraped and processed legal data.
    const relevantDocuments = await retrieveSimilarDocuments(input.query);

    let legalContext: string | undefined = undefined;
    let retrievedContextUsed = false;

    if (relevantDocuments.length > 0) {
      // RAG Step 2 (Conceptual GNN Enhancement): Enhance context using GNN insights.
      // This is a placeholder for actual GNN processing.
      legalContext = await enhanceContextWithGNN(relevantDocuments, input.query);
      retrievedContextUsed = true;
    } else {
      console.log("No relevant documents found for the query. Proceeding with general knowledge.");
    }

    // Pass the derived context (or lack thereof) to the prompt.
    const {output} = await generateLegalExplanationPrompt({
      ...input,
      legalContext: legalContext,
    });
    
    // Ensure output structure matches the schema, even if some fields are null/undefined.
    return {
      explanation: output?.explanation ?? "No explanation could be generated.",
      justification: output?.justification,
      retrievedContextUsed: retrievedContextUsed && !!output?.justification, // Consider context used if justification is present
    };
  }
);