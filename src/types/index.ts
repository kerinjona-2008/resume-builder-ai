export interface Profile {
  id: string;
  name: string;
  role: 'candidate' | 'recruiter';
  avatar_url?: string;
  skills: string[];
  experience_years: number;
  resume_score: number;
  created_at: string;
}

export interface Resume {
  id: string;
  user_id: string;
  title: string;
  file_path?: string;
  parsed_content?: any;
  score: number;
  created_at: string;
}

export interface ResumeSection {
  id: string;
  resume_id: string;
  section_type: string;
  content: any;
  created_at: string;
}

export interface Job {
  id: string;
  recruiter_id: string;
  title: string;
  company: string;
  location: string;
  salary: string;
  experience_level: string;
  employment_type: 'remote' | 'hybrid' | 'on-site';
  description: string;
  requirements: string[];
  responsibilities: string[];
  benefits: string[];
  skills: string[];
  created_at: string;
}

export interface Application {
  id: string;
  candidate_id: string;
  job_id: string;
  stage: 'Applied' | 'Screening' | 'Interview' | 'Offer' | 'Rejected';
  match_score: number;
  next_action?: string;
  created_at: string;
  updated_at: string;
  job?: Job;
  candidate_profile?: Profile;
}

export interface SavedJob {
  id: string;
  user_id: string;
  job_id: string;
  created_at: string;
  job?: Job;
}

export interface Interview {
  id: string;
  user_id: string;
  application_id: string;
  type: string;
  difficulty: string;
  score: number;
  feedback?: any;
  created_at: string;
  job_title?: string;
  company?: string;
}

export interface InterviewQuestion {
  id: string;
  interview_id: string;
  question: string;
  timer_seconds: number;
  candidate_answer?: string;
  evaluation_score?: number;
  evaluation_feedback?: string;
}

export interface Course {
  id: string;
  title: string;
  provider: string;
  duration: string;
  difficulty: string;
  skills: string[];
  recommendation_reason?: string;
  progress: number;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  read: boolean;
  created_at: string;
}

export interface ConversationMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp?: string;
}

export interface AIConversation {
  id: string;
  user_id: string;
  messages: ConversationMessage[];
  created_at: string;
  updated_at: string;
}

export interface ResumeAnalysisResult {
  overallScore: number;
  label: string;
  skillsMatch: number;
  experienceMatch: number;
  educationMatch: number;
  keywordMatch: number;
  strengths: string[];
  missingSkills: string[];
  matchedKeywords: string[];
  missingKeywords: string[];
  recommendedKeywords: string[];
  atsScore: number;
  recommendations: string[];
  isMock?: boolean;
}

export interface JobMatchResult {
  skillsMatch: number;
  experienceMatch: number;
  educationMatch: number;
  responsibilitiesMatch: number;
  keywordsMatch: number;
  whatMatches: string[];
  whatIsMissing: string[];
  howToImprove: string[];
  isMock?: boolean;
}

export interface InterviewQuestionResult {
  question: string;
  timerSeconds: number;
  hint: string;
  isMock?: boolean;
}

export interface AnswerEvaluationResult {
  overallScore: number;
  communicationScore: number;
  confidenceScore: number;
  technicalScore: number;
  relevanceScore: number;
  feedback: string;
  strengths: string[];
  improvements: string[];
  idealAnswer: string;
  isMock?: boolean;
}
