export interface UserProfile {
  profileCompletionPercentage: number;
  bioPromptResponses: { response: string }[];
}

export interface DynamicMessage {
  message: string;
  highlightedWords: string[];
}

export interface UsePromptNudgeProps {
  beforeMatch: boolean;
}
