export interface Candidate {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  city: string;
  country: string;
  headline: string;
  summary: string;
  skills: string[];
  languages: { name: string; level: string }[];
  experience: { role: string; company: string; period: string; details: string }[];
  education: { degree: string; institution: string; period: string }[];
  certifications: string[];
}

export interface BrandSettings {
  companyName: string;
  logoText: string;
  primaryColor: string;
}

export interface CandidateData {
  candidates: Candidate[];
}