'use server';
/**
 * @fileOverview This file provides a Genkit flow for generating personalized study recommendations
 * and performance analysis for students based on their test results.
 *
 * - personalizedStudyRecommendations - A function that handles the generation of recommendations.
 * - PersonalizedStudyRecommendationsInput - The input type for the recommendations function.
 * - PersonalizedStudyRecommendationsOutput - The return type for the recommendations function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PersonalizedStudyRecommendationsInputSchema = z.object({
  subject: z.string().describe('The subject of the test (e.g., Physics, Mathematics).'),
  className: z.string().describe('The class the student is in (e.g., 10-A, 12-Maths).'),
  score: z.number().describe('The student\'s score on the test.'),
  totalQuestions: z.number().describe('The total number of questions in the test.'),
  studentAnswers: z.array(
    z.object({
      questionText: z.string().describe('The text of the question.'),
      studentAnswer: z.string().describe('The answer provided by the student.'),
      correctAnswer: z.string().describe('The correct answer to the question.'),
      isCorrect: z.boolean().describe('Whether the student\'s answer was correct.'),
    })
  ).describe('A detailed list of questions, student answers, and correctness.'),
});
export type PersonalizedStudyRecommendationsInput = z.infer<
  typeof PersonalizedStudyRecommendationsInputSchema
>;

const PersonalizedStudyRecommendationsOutputSchema = z.object({
  strengths: z.array(z.string()).describe('Areas where the student performed well.'),
  weaknesses: z.array(z.string()).describe('Areas where the student needs improvement.'),
  studyRecommendations: z
    .array(z.string())
    .describe('Specific advice for improving performance.'),
  overallAnalysis: z.string().describe('An overall analysis of the student\'s performance.'),
});
export type PersonalizedStudyRecommendationsOutput = z.infer<
  typeof PersonalizedStudyRecommendationsOutputSchema
>;

export async function personalizedStudyRecommendations(
  input: PersonalizedStudyRecommendationsInput
): Promise<PersonalizedStudyRecommendationsOutput> {
  return personalizedStudyRecommendationsFlow(input);
}

const personalizedStudyRecommendationsPrompt = ai.definePrompt({
  name: 'personalizedStudyRecommendationsPrompt',
  input: {schema: PersonalizedStudyRecommendationsInputSchema},
  output: {schema: PersonalizedStudyRecommendationsOutputSchema},
  prompt: `You are an AI-powered academic tutor specializing in helping students improve their performance.
Your task is to analyze the provided test results for a student in {{className}} taking a {{subject}} test.

Based on the student's performance (Score: {{score}}/{{totalQuestions}}), identify their strengths and weaknesses, and provide personalized study recommendations.

Here are the detailed results of the test:
{{#each studentAnswers}}
  Question: "{{{questionText}}}"
  Student's Answer: "{{{studentAnswer}}}"
  Correct Answer: "{{{correctAnswer}}}"
  Result: {{#if isCorrect}}Correct{{else}}Incorrect{{/if}}
---
{{/each}}

Please provide an overall analysis of the student's performance, list their specific strengths, highlight their weaknesses, and offer actionable study recommendations to help them improve.

The output should be a JSON object with the following structure, adhering to the descriptions for each field:
{{jsonSchema output.schema}}`,
});

const personalizedStudyRecommendationsFlow = ai.defineFlow(
  {
    name: 'personalizedStudyRecommendationsFlow',
    inputSchema: PersonalizedStudyRecommendationsInputSchema,
    outputSchema: PersonalizedStudyRecommendationsOutputSchema,
  },
  async input => {
    const {output} = await personalizedStudyRecommendationsPrompt(input);
    return output!;
  }
);
