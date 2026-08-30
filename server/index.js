import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config({ path: '../.env' }); // Load .env from root

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3001;
const GROQ_API_KEY = process.env.GROQ_API_KEY;

// Check if Groq is configured
console.log('Groq API configuration: ' + (GROQ_API_KEY ? 'CONFIGURED (Using Groq API)' : 'NOT CONFIGURED (Using Mock Fallback)'));

// Helper to make fetch call to Groq
async function queryGroq(messages, responseFormat = null) {
  if (!GROQ_API_KEY) {
    throw new Error('Groq API Key is not configured');
  }

  const payload = {
    model: 'llama3-8b-8192',
    messages: messages,
    temperature: 0.3,
  };

  if (responseFormat) {
    payload.response_format = responseFormat;
  }

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${GROQ_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Groq API Error: ${response.status} - ${errText}`);
  }

  const data = await response.json();
  return data.choices[0].message.content;
}

// 1. Analyze Resume Against Job Description
app.post('/api/ai/analyze-resume', async (req, res) => {
  const { resumeContent, jobDescription } = req.body;

  if (!GROQ_API_KEY) {
    return res.json({ isMock: true, ...getMockAnalysis() });
  }

  try {
    const systemPrompt = `You are an expert ATS (Applicant Tracking System) optimizer and career consultant.
Analyze the provided resume against the job description.
Return a structured JSON object. DO NOT include any markdown code blocks or wrapper text, just raw JSON.
The JSON object must have EXACTLY the following structure:
{
  "overallScore": number (0-100),
  "label": string (e.g. "Excellent Match", "Good Match", "Fair Match", "Poor Match"),
  "skillsMatch": number (0-100),
  "experienceMatch": number (0-100),
  "educationMatch": number (0-100),
  "keywordMatch": number (0-100),
  "strengths": string[],
  "missingSkills": string[],
  "matchedKeywords": string[],
  "missingKeywords": string[],
  "recommendedKeywords": string[],
  "atsScore": number (0-100),
  "recommendations": string[]
}`;

    const userPrompt = `RESUME CONTENT:\n${resumeContent || 'N/A'}\n\nJOB DESCRIPTION:\n${jobDescription || 'N/A'}`;

    const responseText = await queryGroq([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt }
    ], { type: 'json_object' });

    const result = JSON.parse(responseText);
    res.json({ isMock: false, ...result });
  } catch (error) {
    console.error('Error analyzing resume with Groq:', error);
    res.json({ isMock: true, ...getMockAnalysis(), error: error.message });
  }
});

// 2. Match Resume to Job Post
app.post('/api/ai/match-resume', async (req, res) => {
  const { resumeContent, jobDetails } = req.body;

  if (!GROQ_API_KEY) {
    return res.json({ isMock: true, ...getMockMatch() });
  }

  try {
    const systemPrompt = `You are a professional HR recruiter. Compare the candidate's resume content against the job details.
Identify what matches, what is missing, and how they can improve.
Return a structured JSON object. DO NOT include markdown blocks.
Required structure:
{
  "skillsMatch": number,
  "experienceMatch": number,
  "educationMatch": number,
  "responsibilitiesMatch": number,
  "keywordsMatch": number,
  "whatMatches": string[],
  "whatIsMissing": string[],
  "howToImprove": string[]
}`;

    const userPrompt = `RESUME:\n${resumeContent}\n\nJOB DETAILS:\n${JSON.stringify(jobDetails)}`;

    const responseText = await queryGroq([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt }
    ], { type: 'json_object' });

    const result = JSON.parse(responseText);
    res.json({ isMock: false, ...result });
  } catch (error) {
    console.error('Error matching resume with Groq:', error);
    res.json({ isMock: true, ...getMockMatch(), error: error.message });
  }
});

// 3. Generate Interview Question
app.post('/api/ai/interview-question', async (req, res) => {
  const { jobTitle, interviewType, difficulty, experienceLevel, history = [] } = req.body;

  if (!GROQ_API_KEY) {
    return res.json({ isMock: true, ...getMockInterviewQuestion(interviewType, history.length) });
  }

  try {
    const systemPrompt = `You are an AI interviewer conducting a professional interview.
Generate the next question based on the role, interview type, difficulty, and conversation history.
Keep the question challenging, clear, and relevant.
Return a structured JSON object. Structure:
{
  "question": string,
  "timerSeconds": number,
  "hint": string
}`;

    const userPrompt = `Role: ${jobTitle}
Type: ${interviewType} (HR, Technical, Behavioral, System Design)
Difficulty: ${difficulty}
Experience Level: ${experienceLevel}
Conversation History:\n${history.map(h => `${h.role === 'user' ? 'Candidate' : 'Interviewer'}: ${h.content}`).join('\n')}`;

    const responseText = await queryGroq([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt }
    ], { type: 'json_object' });

    const result = JSON.parse(responseText);
    res.json({ isMock: false, ...result });
  } catch (error) {
    console.error('Error generating question with Groq:', error);
    res.json({ isMock: true, ...getMockInterviewQuestion(interviewType, history.length), error: error.message });
  }
});

// 4. Evaluate Interview Answer
app.post('/api/ai/evaluate-answer', async (req, res) => {
  const { question, answer } = req.body;

  if (!GROQ_API_KEY) {
    return res.json({ isMock: true, ...getMockAnswerEvaluation() });
  }

  try {
    const systemPrompt = `You are a hiring manager evaluating a candidate's answer to an interview question.
Assess the response across: Communication, Technical Knowledge, Relevance, and Structure.
Provide constructive feedback.
Return a structured JSON object:
{
  "overallScore": number (0-100),
  "communicationScore": number (0-100),
  "confidenceScore": number (0-100),
  "technicalScore": number (0-100),
  "relevanceScore": number (0-100),
  "feedback": string,
  "strengths": string[],
  "improvements": string[],
  "idealAnswer": string
}`;

    const userPrompt = `QUESTION: ${question}\n\nCANDIDATE ANSWER: ${answer}`;

    const responseText = await queryGroq([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt }
    ], { type: 'json_object' });

    const result = JSON.parse(responseText);
    res.json({ isMock: false, ...result });
  } catch (error) {
    console.error('Error evaluating answer with Groq:', error);
    res.json({ isMock: true, ...getMockAnswerEvaluation(), error: error.message });
  }
});

// 5. Generate Job Description
app.post('/api/ai/generate-job-description', async (req, res) => {
  const { jobTitle, company, location, employmentType, experience } = req.body;

  if (!GROQ_API_KEY) {
    return res.json({ isMock: true, ...getMockJobDescription(jobTitle, company) });
  }

  try {
    const systemPrompt = `You are an expert HR content writer. Generate a comprehensive job description for the specified role.
Return a structured JSON object:
{
  "description": string,
  "requirements": string[],
  "responsibilities": string[],
  "benefits": string[],
  "skills": string[]
}`;

    const userPrompt = `Role: ${jobTitle}\nCompany: ${company}\nLocation: ${location}\nType: ${employmentType}\nExperience: ${experience}`;

    const responseText = await queryGroq([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt }
    ], { type: 'json_object' });

    const result = JSON.parse(responseText);
    res.json({ isMock: false, ...result });
  } catch (error) {
    console.error('Error generating job description with Groq:', error);
    res.json({ isMock: true, ...getMockJobDescription(jobTitle, company), error: error.message });
  }
});

// 6. Chat with Assistant
app.post('/api/ai/chat', async (req, res) => {
  const { messages, userContext } = req.body;

  if (!GROQ_API_KEY) {
    return res.json({ isMock: true, content: getMockChatResponse(messages) });
  }

  try {
    const systemPrompt = `You are RecruitAI, a helpful, intelligent AI career matching assistant.
You help candidates improve their resume, find suitable jobs, and prepare for interviews.
You help recruiters find candidates and post jobs.
Use the candidate/user context to personalize your suggestions.
Candidate Context:\n${JSON.stringify(userContext || {})}
Provide responses in clear Markdown format, structured with headings, lists, and bold text. Keep it concise, professional, and actionable.`;

    const groqMessages = [
      { role: 'system', content: systemPrompt },
      ...messages
    ];

    const content = await queryGroq(groqMessages);
    res.json({ isMock: false, content });
  } catch (error) {
    console.error('Error in AI Assistant chat:', error);
    res.json({ isMock: true, content: getMockChatResponse(messages) + '\n\n*(Note: Groq API failed, using fallback responses. Error: ' + error.message + ')*' });
  }
});

// --- MOCK FALLBACK DATA GENERATORS ---

function getMockAnalysis() {
  return {
    overallScore: 87,
    label: "Excellent Match",
    skillsMatch: 92,
    experienceMatch: 85,
    educationMatch: 90,
    keywordMatch: 80,
    strengths: [
      "Strong React & TypeScript foundations with hands-on project experience.",
      "Clear explanation of accomplishments rather than just list of tasks.",
      "Solid knowledge of frontend build tools (Vite, Webpack) and REST APIs."
    ],
    missingSkills: [
      "Docker - Missing containerization experience in deployment section.",
      "AWS (S3/EC2) - Missing cloud infrastructure experience.",
      "CI/CD - Pipeline automation is not mentioned."
    ],
    matchedKeywords: ["React", "TypeScript", "Vite", "REST API", "Tailwind CSS", "Redux"],
    missingKeywords: ["Docker", "Kubernetes", "AWS", "CI/CD", "Next.js", "Jest"],
    recommendedKeywords: ["Cloud Deployment", "Microfrontends", "Unit Testing", "Webpack", "SQL"],
    atsScore: 89,
    recommendations: [
      "Add measurable metrics to your work experience. Example: 'Improved frontend load time by 30%'.",
      "List Docker and AWS in your Technical Skills block and mention them in at least one project description.",
      "Expand keyword coverage by listing 'Jest' or 'Testing Library' for testing experience."
    ]
  };
}

function getMockMatch() {
  return {
    skillsMatch: 90,
    experienceMatch: 85,
    educationMatch: 80,
    responsibilitiesMatch: 88,
    keywordsMatch: 82,
    whatMatches: [
      "Vast frontend developer experience in React and TypeScript.",
      "Familiarity with responsive CSS frameworks like Tailwind CSS.",
      "Experience with state management tools (Redux Toolkit/Zustand)."
    ],
    whatIsMissing: [
      "Direct experience working with GraphQL APIs.",
      "Testing frameworks coverage like Jest or Cypress."
    ],
    howToImprove: [
      "Add a section or project that utilizes GraphQL or Apollo client.",
      "Mention testing practices (unit and integration tests) in your previous jobs."
    ]
  };
}

function getMockInterviewQuestion(type, index) {
  const hrQuestions = [
    { question: "Tell me about yourself and why you're interested in joining our team.", timerSeconds: 90, hint: "Focus on your relevant career milestones and what matches the company's culture." },
    { question: "Describe a time you had a conflict with a teammate. How did you resolve it?", timerSeconds: 120, hint: "Use the STAR method: Situation, Task, Action, Result. Keep it professional." }
  ];

  const techQuestions = [
    { question: "Explain the difference between useEffect dependency array states and how to prevent memory leaks.", timerSeconds: 120, hint: "Discuss cleanup functions, comparison of dependency values, and empty dependencies." },
    { question: "How does React fiber architecture and concurrent rendering work under the hood?", timerSeconds: 180, hint: "Mention reconciliation, scheduling, interruptible rendering, and startTransition." }
  ];

  const behavioralQuestions = [
    { question: "Tell me about a project that failed or didn't go as planned. What did you learn?", timerSeconds: 120, hint: "Be honest about the failure, focus on your reaction, adaptability, and takeaways." }
  ];

  const designQuestions = [
    { question: "Design a real-time collaborative document editor like Google Docs.", timerSeconds: 180, hint: "Address operational transformation, CRDTs, WebSocket communication, caching, and scalability." }
  ];

  let list = hrQuestions;
  if (type === 'Technical') list = techQuestions;
  if (type === 'Behavioral') list = behavioralQuestions;
  if (type === 'System Design') list = designQuestions;

  return list[index % list.length];
}

function getMockAnswerEvaluation() {
  return {
    overallScore: 84,
    communicationScore: 88,
    confidenceScore: 85,
    technicalScore: 80,
    relevanceScore: 85,
    feedback: "The answer was structured well and addressed the main points. The explanation of useEffect cleanup was accurate, but could have elaborated on aborting async network requests to completely prevent leaks.",
    strengths: [
      "Clear explanation of why cleanup functions are invoked.",
      "Confident tone and precise terminology."
    ],
    improvements: [
      "Elaborate on how to handle unresolved promises or event listeners in cleaner details.",
      "Provide a concrete example of an abort controller."
    ],
    idealAnswer: "In React, memory leaks occur when a component state is updated after it unmounts, or subscriptions/listeners remain active. In a useEffect hook, we return a cleanup function to unsubscribe or cancel fetch calls using an AbortController. For instance: return () => controller.abort();"
  };
}

function getMockJobDescription(title, company) {
  return {
    description: `We are looking for a skilled ${title} to join ${company}. You will build and scale our web systems, ensuring high performance, accessibility, and clean design.`,
    requirements: [
      "3+ years of experience in front-end development or relevant field.",
      "Proficient in React, TypeScript, and Tailwind CSS.",
      "Experience with state management libraries like Redux, Zustand, or Recoil.",
      "Familiarity with modern bundlers like Vite or Webpack."
    ],
    responsibilities: [
      "Develop responsive and accessible user interfaces.",
      "Collaborate with backend engineers to integrate API endpoints.",
      "Write clean, maintainable, and well-tested code.",
      "Participate in code reviews and design discussions."
    ],
    benefits: [
      "Competitive salary and health insurance.",
      "Remote-first work environment.",
      "Learning and development budget.",
      "Flexible working hours."
    ],
    skills: ["React", "TypeScript", "Tailwind CSS", "Vite", "Git", "REST APIs"]
  };
}

function getMockChatResponse(messages) {
  const lastMsg = messages[messages.length - 1]?.content?.toLowerCase() || '';

  if (lastMsg.includes('score') || lastMsg.includes('why am i')) {
    return `### Improving Your Match Score
Your current match score is **80%** because:
1. **Missing Technologies**: The job description lists **Docker** and **AWS** under requirements, which aren't in your CV.
2. **Missing Keywords**: 'Continuous Integration' and 'GraphQL' are not found.

**Action Plan:**
* Add AWS or Docker to your skills section.
* Mention a project where you dockerized an app or deployed a frontend to AWS S3.
* Optimize keyword usage.`;
  }

  if (lastMsg.includes('skills') || lastMsg.includes('missing')) {
    return `### Missing Skills Identified
Based on current job matches, recruiters are looking for:
* **Docker / Containers**: Used for dev environments.
* **AWS / Cloud hosting**: Deploying services.
* **Jest / Testing Library**: Frontend unit and integration testing.

I recommend taking the **Docker & Kubernetes** or **AWS Fundamentals** courses in our **Learning Center**!`;
  }

  if (lastMsg.includes('jobs') || lastMsg.includes('apply')) {
    return `### Recommended Job Opportunities
Here are your top matching jobs:
1. **AI/ML Engineer** at *TechNova* (94% Match) - Bengaluru / Hybrid.
2. **Full Stack Developer** at *InnovateLabs* (91% Match) - Remote.
3. **Frontend Developer** at *CloudCore* (89% Match) - Chennai / On-site.

You can apply directly from the **Job Search** tab!`;
  }

  return `### Hello! I am RecruitAI, your AI Career Assistant.
I can help you:
* Analyze your resume against job posts to improve your ATS score.
* Identify skill gaps and recommend online courses.
* Generate mock interview questions and grade your answers.
* Chat about career tips, resume rewriting, or job matching.

How can I help you today? Please ask any questions or choose one of the suggested prompts below.`;
}

app.listen(PORT, () => {
  console.log(`Backend server is running on http://localhost:${PORT}`);
});
