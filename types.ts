
export interface JobPosting {
  id: string;
  jobTitle: string;
  companyName: string;
  location: string;
  salary: string;
  description: string;
  skills: string[];
  platform: string;
  url: string;
  postedDate: string;
}

export interface ChatMessage {
  role: 'user' | 'model' | 'system';
  text: string;
}

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  resume: string;
}

export interface Experience {
  id: string;
  company: string;
  position: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
}

export interface Education {
  id: string;
  school: string;
  degree: string;
  field: string;
  graduationDate: string;
}

export interface Skill {
  id: string;
  name: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
}

export type TemplateId = 'modern' | 'classic' | 'elegant' | 'ats-simple';

export interface CustomTemplate {
    id: string;
    name: string;
    baseTemplateId: TemplateId;
    themeColor: string;
    sectionOrder: string[];
}

export interface ResumeData {
    fullName: string;
    email: string;
    phone: string;
    location: string;
    linkedin?: string;
    website?: string;
    role: string;
    summary: string;
    experience: Experience[];
    education: Education[];
    skills: Skill[];
    templateId: TemplateId;
    themeColor: string;
    sectionOrder: string[];
    isFresher: boolean;
}

// --- Interview Bot Types ---

export interface JobDetails {
    role: string;
    experience: string;
    focus: string[];
    company?: string;
}

export interface Message {
    id: string;
    role: 'user' | 'model';
    text: string;
    timestamp: number;
    feedback?: {
        clarity: string;
        relevance: string;
        starMethod: string;
        confidence: string;
        pronunciation?: string;
    }
}

export interface FeedbackData {
    score: number;
    summary: string;
    behavioralAnalysis: {
        eyeContact: string;
        facialExpressions: string;
        toneOfVoice: string;
        stressLevel: string;
    };
    strengths: string[];
    improvements: string[];
}

// --- Admin & Security Types ---

export type Permission = 
    | 'view_dashboard' 
    | 'manage_users' 
    | 'manage_roles' 
    | 'view_audit_logs' 
    | 'edit_jobs' 
    | 'delete_jobs';

export interface AdminRole {
    id: string;
    name: string;
    permissions: Permission[];
    description: string;
}

export interface AdminUser {
    id: string;
    username: string;
    email: string;
    roleId: string;
    lastLogin: string;
    status: 'active' | 'suspended';
}

export interface AuditLog {
    id: string;
    timestamp: string;
    userId: string;
    username: string;
    action: string;
    resource: string;
    status: 'success' | 'failure' | 'denied';
    ip: string;
    details?: string;
}

export interface ContactMessage {
    id: string;
    name: string;
    email: string;
    message: string;
    timestamp: string;
    status: 'unread' | 'read';
}
