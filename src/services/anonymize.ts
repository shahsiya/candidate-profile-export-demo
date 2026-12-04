import type { Candidate } from "../types/candidate";

export type ProfileMode = "named" | "anonymous";

export function toAnonymousCandidate(candidate: Candidate): Candidate {
  // Create a fresh object; never mutate the source candidate.
  return {
    ...candidate,
    firstName: "Aday",
    lastName: "Profili",
    email: "",
    phone: "",
    city: "",
    country: "",
    // Remove direct identifiers from free text in this demo.
    summary: candidate.summary,
    experience: candidate.experience.map((item) => ({
      ...item,
      // Employer names may identify a person in some contexts. Replace by default.
      company: "Önceki İşveren"
    })),
    education: candidate.education.map((item) => ({
      ...item,
      institution: "Üniversite"
    }))
  };
}

export function getProfile(candidate: Candidate, mode: ProfileMode): Candidate {
  return mode === "anonymous" ? toAnonymousCandidate(candidate) : candidate;
}