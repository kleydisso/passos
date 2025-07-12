// src/ai/flows/suggest-learning-interventions.ts
'use server';

/**
 * @fileOverview This file defines a Genkit flow for suggesting learning interventions
 * when a student's performance declines. It takes student performance data as input
 * and outputs suggested interventions.
 *
 * - suggestLearningInterventions - A function that suggests learning interventions.
 * - SuggestLearningInterventionsInput - The input type for the suggestLearningInterventions function.
 * - SuggestLearningInterventionsOutput - The return type for the suggestLearningInterventions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestLearningInterventionsInputSchema = z.object({
  studentName: z.string().describe('The name of the student.'),
  performanceData: z
    .string()
    .describe(
      'A string containing the student performance data, including scores, grades, and any other relevant metrics.  Include specific details about areas where the student is struggling.'
    ),
  previousInterventions: z
    .string()
    .optional()
    .describe(
      'A description of any previous interventions attempted for this student and their outcomes.'
    ),
});
export type SuggestLearningInterventionsInput = z.infer<
  typeof SuggestLearningInterventionsInputSchema
>;

const SuggestLearningInterventionsOutputSchema = z.object({
  suggestedInterventions: z
    .string()
    .describe(
      'A list of suggested learning interventions tailored to the student, based on their performance data.'
    ),
  reasoning: z
    .string()
    .describe(
      'The reasoning behind the suggested interventions, explaining why they are appropriate for this student.'
    ),
});
export type SuggestLearningInterventionsOutput = z.infer<
  typeof SuggestLearningInterventionsOutputSchema
>;

export async function suggestLearningInterventions(
  input: SuggestLearningInterventionsInput
): Promise<SuggestLearningInterventionsOutput> {
  return suggestLearningInterventionsFlow(input);
}

const suggestLearningInterventionsPrompt = ai.definePrompt({
  name: 'suggestLearningInterventionsPrompt',
  input: {schema: SuggestLearningInterventionsInputSchema},
  output: {schema: SuggestLearningInterventionsOutputSchema},
  prompt: `You are an AI assistant to a teacher. Given the following student's name, performance data, and previous interventions, suggest learning interventions to help the student improve.

Student Name: {{{studentName}}}
Performance Data: {{{performanceData}}}
Previous Interventions: {{{previousInterventions}}}

Consider the student's individual needs and learning style when suggesting interventions. Interventions should be concrete and actionable. Explain your reasoning for suggesting each intervention.

Format your response as follows:

Suggested Interventions: [list of interventions]
Reasoning: [explanation of why the interventions are appropriate]`,
});

const suggestLearningInterventionsFlow = ai.defineFlow(
  {
    name: 'suggestLearningInterventionsFlow',
    inputSchema: SuggestLearningInterventionsInputSchema,
    outputSchema: SuggestLearningInterventionsOutputSchema,
  },
  async input => {
    const {output} = await suggestLearningInterventionsPrompt(input);
    return output!;
  }
);
