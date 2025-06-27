export enum BehaviorScoreStatus {
  LOW = 'LOW',
  GOOD = 'GOOD',
}

export interface ScoreItem {
  currentScore: number;
  improvable: number;
}

export interface MemeSwipeSection {
  normalMemeSwipe: ScoreItem;
  unidirectionalMemeSwipe: ScoreItem;
  rageMemeSwipe: ScoreItem;
  sectionSum: number;
  status: BehaviorScoreStatus;
}

export interface ProfileQualitySection {
  matchAgeRange: ScoreItem;
  facePhotoUpload: ScoreItem;
  profileCompletion: ScoreItem;
  sectionSum: number;
  status: BehaviorScoreStatus;
}

export interface TrustSafetySection {
  profileVerificationSuccess: ScoreItem;
  profileVerificationAttempts: ScoreItem;
  profileReports: ScoreItem;
  sectionSum: number;
  status: BehaviorScoreStatus;
}

export interface SectionWiseScores {
  memeSwipe: MemeSwipeSection;
  profileQuality: ProfileQualitySection;
  trustSafety: TrustSafetySection;
}

export interface BehaviorScoreData {
  userBehaviourScore: number;
  sectionWiseScores: SectionWiseScores;
}

export interface BehaviorScoreResponse {
  success: boolean;
  data: BehaviorScoreData;
}

// Raw API Response Types (snake_case as returned from backend)
export interface ScoreItemRaw {
  current_score: number;
  improvable: number;
}

export interface MemeSwipeSectionRaw {
  normal_meme_swipe: ScoreItemRaw;
  unidirectional_meme_swipe: ScoreItemRaw;
  rage_meme_swipe: ScoreItemRaw;
  section_sum: number;
  status: BehaviorScoreStatus;
}

export interface ProfileQualitySectionRaw {
  match_age_range: ScoreItemRaw;
  face_photo_upload: ScoreItemRaw;
  profile_completion: ScoreItemRaw;
  section_sum: number;
  status: BehaviorScoreStatus;
}

export interface TrustSafetySectionRaw {
  profile_verification_success: ScoreItemRaw;
  profile_verification_attempts: ScoreItemRaw;
  profile_reports: ScoreItemRaw;
  section_sum: number;
  status: BehaviorScoreStatus;
}

export interface SectionWiseScoresRaw {
  meme_swipe: MemeSwipeSectionRaw;
  profile_quality: ProfileQualitySectionRaw;
  trust_safety: TrustSafetySectionRaw;
}

export interface BehaviorScoreDataRaw {
  user_behaviour_score: number;
  section_wise_scores: SectionWiseScoresRaw;
}

export interface BehaviorScoreRawResponse {
  success: boolean;
  data: BehaviorScoreDataRaw;
}

export const convertBehaviorScoreResponse = (
  rawResponse: BehaviorScoreRawResponse
): BehaviorScoreResponse => {
  const convertScoreItem = (raw: ScoreItemRaw): ScoreItem => ({
    currentScore: raw.current_score,
    improvable: raw.improvable,
  });

  const convertMemeSwipeSection = (raw: MemeSwipeSectionRaw): MemeSwipeSection => ({
    normalMemeSwipe: convertScoreItem(raw.normal_meme_swipe),
    unidirectionalMemeSwipe: convertScoreItem(raw.unidirectional_meme_swipe),
    rageMemeSwipe: convertScoreItem(raw.rage_meme_swipe),
    sectionSum: raw.section_sum,
    status: raw.status,
  });

  const convertProfileQualitySection = (raw: ProfileQualitySectionRaw): ProfileQualitySection => ({
    matchAgeRange: convertScoreItem(raw.match_age_range),
    facePhotoUpload: convertScoreItem(raw.face_photo_upload),
    profileCompletion: convertScoreItem(raw.profile_completion),
    sectionSum: raw.section_sum,
    status: raw.status,
  });

  const convertTrustSafetySection = (raw: TrustSafetySectionRaw): TrustSafetySection => ({
    profileVerificationSuccess: convertScoreItem(raw.profile_verification_success),
    profileVerificationAttempts: convertScoreItem(raw.profile_verification_attempts),
    profileReports: convertScoreItem(raw.profile_reports),
    sectionSum: raw.section_sum,
    status: raw.status,
  });

  return {
    success: rawResponse.success,
    data: {
      userBehaviourScore: rawResponse.data.user_behaviour_score,
      sectionWiseScores: {
        memeSwipe: convertMemeSwipeSection(rawResponse.data.section_wise_scores.meme_swipe),
        profileQuality: convertProfileQualitySection(rawResponse.data.section_wise_scores.profile_quality),
        trustSafety: convertTrustSafetySection(rawResponse.data.section_wise_scores.trust_safety),
      },
    },
  };
};

// Helper type for individual section types
export type BehaviorScoreSection = MemeSwipeSection | ProfileQualitySection | TrustSafetySection;

// Type for section names
export type SectionName = keyof SectionWiseScores;

// Type for score item names within each section
export type MemeSwipeScoreItem = keyof Omit<MemeSwipeSection, 'sectionSum' | 'status'>;
export type ProfileQualityScoreItem = keyof Omit<ProfileQualitySection, 'sectionSum' | 'status'>;
export type TrustSafetyScoreItem = keyof Omit<TrustSafetySection, 'sectionSum' | 'status'>;