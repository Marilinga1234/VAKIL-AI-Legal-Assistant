'use server';

/**
 * @fileOverview Categorizes legal queries into predefined categories such as FIR, Bail, Trial, and Appeal.
 *
 * - categorizeLegalQuery - A function that categorizes the legal query.
 * - CategorizeLegalQueryInput - The input type for the categorizeLegalQuery function.
 * - CategorizeLegalQueryOutput - The return type for the categorizeLegalQuery function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CategorizeLegalQueryInputSchema = z.object({
  query: z.string().describe('The legal query to categorize.'),
});
export type CategorizeLegalQueryInput = z.infer<typeof CategorizeLegalQueryInputSchema>;

const CategorizeLegalQueryOutputSchema = z.object({
  category: z
    .string()
    .describe(
      'The category of the legal query. Must be one of: FIR, Bail, Trial, Appeal, IPC, CrPC, Other.'
    ),
  confidence: z
    .number()
    .min(0)
    .max(1)
    .describe('The confidence level of the categorization, between 0 and 1.'),
});
export type CategorizeLegalQueryOutput = z.infer<typeof CategorizeLegalQueryOutputSchema>;

export async function categorizeLegalQuery(input: CategorizeLegalQueryInput): Promise<CategorizeLegalQueryOutput> {
  return categorizeLegalQueryFlow(input);
}

const categorizeLegalQueryPrompt = ai.definePrompt({
  name: 'categorizeLegalQueryPrompt',
  input: {schema: CategorizeLegalQueryInputSchema},
  output: {schema: CategorizeLegalQueryOutputSchema},
  prompt: `You are a legal expert specializing in categorizing legal queries related to the Indian legal system.

  Given a user query, determine its category. The possible categories are: FIR, Bail, Trial, Appeal, IPC, CrPC, Other.

  Return the category and a confidence level between 0 and 1.

  Query: {{{query}}}`,
});

const categorizeLegalQueryFlow = ai.defineFlow(
  {
    name: 'categorizeLegalQueryFlow',
    inputSchema: CategorizeLegalQueryInputSchema,
    outputSchema: CategorizeLegalQueryOutputSchema,
  },
  async input => {
    const {output} = await categorizeLegalQueryPrompt(input);
    return output!;
  }
);
