import { mockAIService } from '../services/ai/mockAIService';

async function run() {
  const resume = `John Doe\nExperience: 3 years as Frontend Engineer\nSkills: React, TypeScript, Vite, Tailwind CSS`;
  const job = `Frontend Engineer role requiring React, TypeScript, Docker, AWS`;
  console.log('Running mock analyzeResume...');
  const result = await mockAIService.analyzeResume(resume, job);
  console.log('Result:', JSON.stringify(result, null, 2));
}

run().catch(err => console.error('Error:', err));
