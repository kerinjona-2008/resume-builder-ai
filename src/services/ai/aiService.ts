import { 
  ResumeAnalysisResult, 
  JobMatchResult, 
  InterviewQuestionResult, 
  AnswerEvaluationResult 
} from '../../types';
import { mockAIService } from './mockAIService';

export const aiService = {
  // 1. Analyze Resume
  analyzeResume: async (resumeContent: string, jobDescription: string): Promise<ResumeAnalysisResult> => {
    try {
      const res = await fetch('/api/ai/analyze-resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resumeContent, jobDescription }),
      });
      if (!res.ok) throw new Error('API server returned error');
      return await res.json();
    } catch (e) {
      console.warn('API call failed, falling back to mock AI service:', e);
      return mockAIService.analyzeResume(resumeContent, jobDescription);
    }
  },

  // 2. Match Resume to Job Post
  matchResumeToJob: async (resumeContent: string, jobDetails: any): Promise<JobMatchResult> => {
    try {
      const res = await fetch('/api/ai/match-resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resumeContent, jobDetails }),
      });
      if (!res.ok) throw new Error('API server returned error');
      return await res.json();
    } catch (e) {
      console.warn('API call failed, falling back to mock AI service:', e);
      return mockAIService.matchResumeToJob(resumeContent, jobDetails);
    }
  },

  // 3. Generate Interview Question
  generateInterviewQuestion: async (
    jobTitle: string,
    interviewType: string,
    difficulty: string,
    experienceLevel: string,
    history: any[]
  ): Promise<InterviewQuestionResult> => {
    try {
      const res = await fetch('/api/ai/interview-question', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobTitle, interviewType, difficulty, experienceLevel, history }),
      });
      if (!res.ok) throw new Error('API server returned error');
      return await res.json();
    } catch (e) {
      console.warn('API call failed, falling back to mock AI service:', e);
      return mockAIService.generateInterviewQuestion(jobTitle, interviewType, difficulty, experienceLevel, history.length);
    }
  },

  // 4. Evaluate Interview Answer
  evaluateInterviewAnswer: async (question: string, answer: string): Promise<AnswerEvaluationResult> => {
    try {
      const res = await fetch('/api/ai/evaluate-answer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, answer }),
      });
      if (!res.ok) throw new Error('API server returned error');
      return await res.json();
    } catch (e) {
      console.warn('API call failed, falling back to mock AI service:', e);
      return mockAIService.evaluateInterviewAnswer(question, answer);
    }
  },

  // 5. Generate Job Description
  generateJobDescription: async (
    jobTitle: string,
    company: string,
    location: string,
    employmentType: string,
    experience: string
  ): Promise<any> => {
    try {
      const res = await fetch('/api/ai/generate-job-description', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobTitle, company, location, employmentType, experience }),
      });
      if (!res.ok) throw new Error('API server returned error');
      return await res.json();
    } catch (e) {
      console.warn('API call failed, falling back to mock AI service:', e);
      return mockAIService.generateJobDescription(jobTitle, company, location, employmentType, experience);
    }
  },

  // 6. Chat with Assistant
  chatWithRecruitAI: async (messages: any[], userContext: any): Promise<{ content: string; isMock: boolean }> => {
    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages, userContext }),
      });
      if (!res.ok) throw new Error('API server returned error');
      return await res.json();
    } catch (e) {
      console.warn('API call failed, falling back to mock AI service:', e);
      return mockAIService.chatWithRecruitAI(messages, userContext);
    }
  }
};
