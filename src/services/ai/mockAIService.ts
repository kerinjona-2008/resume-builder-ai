import { 
  ResumeAnalysisResult, 
  JobMatchResult, 
  InterviewQuestionResult, 
  AnswerEvaluationResult 
} from '../../types';

export const mockAIService = {
  // 1. Analyze Resume
  analyzeResume: async (resumeContent: string, jobDescription: string): Promise<ResumeAnalysisResult> => {
    await delay(1500); // Simulate network latency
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
      ],
      isMock: true
    };
  },

  // 2. Match Resume to Job Post
  matchResumeToJob: async (resumeContent: string, jobDetails: any): Promise<JobMatchResult> => {
    await delay(1200);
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
      ],
      isMock: true
    };
  },

  // 3. Generate Interview Question
  generateInterviewQuestion: async (
    jobTitle: string,
    interviewType: string,
    difficulty: string,
    experienceLevel: string,
    historyLength: number
  ): Promise<InterviewQuestionResult> => {
    await delay(1000);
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
    if (interviewType === 'Technical') list = techQuestions;
    if (interviewType === 'Behavioral') list = behavioralQuestions;
    if (interviewType === 'System Design') list = designQuestions;

    const selected = list[historyLength % list.length];
    return { ...selected, isMock: true };
  },

  // 4. Evaluate Interview Answer
  evaluateInterviewAnswer: async (question: string, answer: string): Promise<AnswerEvaluationResult> => {
    await delay(1500);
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
      idealAnswer: "In React, memory leaks occur when a component state is updated after it unmounts, or subscriptions/listeners remain active. In a useEffect hook, we return a cleanup function to unsubscribe or cancel fetch calls using an AbortController. For instance: return () => controller.abort();",
      isMock: true
    };
  },

  // 5. Generate Job Description
  generateJobDescription: async (
    jobTitle: string,
    company: string,
    location: string,
    employmentType: string,
    experience: string
  ): Promise<any> => {
    await delay(1200);
    return {
      description: `We are looking for a skilled ${jobTitle} to join ${company} in our ${location} office (working ${employmentType}). In this role, you will build and scale our web systems, ensuring high performance, accessibility, and clean design.`,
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
      skills: ["React", "TypeScript", "Tailwind CSS", "Vite", "Git", "REST APIs"],
      isMock: true
    };
  },

  // 6. Chat with RecruitAI Assistant
  chatWithRecruitAI: async (messages: any[], userContext: any): Promise<{ content: string; isMock: boolean }> => {
    await delay(800);
    const lastMsg = messages[messages.length - 1]?.content?.toLowerCase() || '';

    if (lastMsg.includes('score') || lastMsg.includes('why am i')) {
      return {
        content: `### Improving Your Match Score
Your current match score is **80%** because:
1. **Missing Technologies**: The job description lists **Docker** and **AWS** under requirements, which aren't in your CV.
2. **Missing Keywords**: 'Continuous Integration' and 'GraphQL' are not found.

**Action Plan:**
* Add AWS or Docker to your skills section.
* Mention a project where you dockerized an app or deployed a frontend to AWS S3.
* Optimize keyword coverage.`,
        isMock: true
      };
    }

    if (lastMsg.includes('skills') || lastMsg.includes('missing')) {
      return {
        content: `### Missing Skills Identified
Based on current job matches, recruiters are looking for:
* **Docker / Containers**: Used for dev environments.
* **AWS / Cloud hosting**: Deploying services.
* **Jest / Testing Library**: Frontend unit and integration testing.

I recommend taking the **Docker & Kubernetes** or **AWS Fundamentals** courses in our **Learning Center**!`,
        isMock: true
      };
    }

    if (lastMsg.includes('jobs') || lastMsg.includes('apply')) {
      return {
        content: `### Recommended Job Opportunities
Here are your top matching jobs:
1. **AI/ML Engineer** at *TechNova* (94% Match) - Bengaluru / Hybrid.
2. **Full Stack Developer** at *InnovateLabs* (91% Match) - Remote.
3. **Frontend Developer** at *CloudCore* (89% Match) - Chennai / On-site.

You can apply directly from the **Job Search** tab!`,
        isMock: true
      };
    }

    return {
      content: `### Hello! I am RecruitAI, your AI Career Assistant.
I can help you:
* Analyze your resume against job posts to improve your ATS score.
* Identify skill gaps and recommend online courses.
* Generate mock interview questions and grade your answers.
* Chat about career tips, resume rewriting, or job matching.

How can I help you today? Please ask any questions or choose one of the suggested prompts below.`,
      isMock: true
    };
  }
};

const delay = (ms: number) => new Promise(res => setTimeout(res, ms));
