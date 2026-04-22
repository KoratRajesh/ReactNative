// export enum BehaviorScoreStatus {
//   LOW = 'LOW',
//   GOOD = 'GOOD',
// }

// export interface ScoreItem {
//   currentScore: number;
//   improvable: number;
//   checklistScore: string;
//   checklistState: string;
//   tileText: string;
//   highlightedWords: string[];
// }

// export enum RecentImpacts {
//   NORMAL_MEME_SWIPE = 'NORMAL_MEME_SWIPE',
//   RAGE_MEME_SWIPE = 'RAGE_MEME_SWIPE',
//   UNIDIRECTIONAL_MEME_SWIPE = 'UNIDIRECTIONAL_MEME_SWIPE',
//   ABNORMAL_AGE_RANGE = 'ABNORMAL_AGE_RANGE',
//   PROFILE_VERIFICATION = 'PROFILE_VERIFICATION',
//   FAILED_VERIFICATION_ATTEMPTS = 'FAILED_VERIFICATION_ATTEMPTS',
//   PROFILE_COMPLETION = 'PROFILE_COMPLETION',
//   PROFILE_REPORTS = 'PROFILE_REPORTS',
//   NSFW_MESSAGE = 'NSFW_MESSAGE',
//   PROFILE_COMPLETION_PERCENTAGE = 'PROFILE_COMPLETION_PERCENTAGE',
//   FACE_PHOTO_MATCHES = 'FACE_PHOTO_MATCHES',
// }
// export enum IntervationTypes {
//   SCORE_UPDATED = 'SCORE_UPDATED',
//   RAGE_SWIPE_WARNING = 'RAGE_SWIPE_WARNING',
//   RAGE_SWIPE_DETECTED = 'RAGE_SWIPE_DETECTED',
//   RAGE_SWIPE_REVERSED = 'RAGE_SWIPE_REVERSED',
//   UNIDIRECTIONAL_SWIPE_DETECTED = 'UNIDIRECTIONAL_SWIPE_DETECTED',
//   UNIDIRECTIONAL_SWIPE_REVERSED = 'UNIDIRECTIONAL_SWIPE_REVERSED',
//   UNIDIRECTIONAL_SWIPE_WARNING = 'UNIDIRECTIONAL_SWIPE_WARNING',
//   MIN_DAILY_SWIPES_DETECTED = 'MIN_DAILY_SWIPES_DETECTED',
//   FAILED_VERIFICATION_ATTEMPT = 'FAILED_VERIFICATION_ATTEMPT',
//   REPORTED_MULTIPLE_TIMES = 'REPORTED_MULTIPLE_TIMES',
//   AGE_RANGE_CHANGED = 'AGE_RANGE_CHANGED',
//   VERIFICATION_SUCCESS = 'VERIFICATION_SUCCESS',
//   GALLERY_UPDATED = 'GALLERY_UPDATED',
//   PROFILE_COMPLETION_SCORE_UPDATED = 'PROFILE_COMPLETION_SCORE_UPDATED',
// }

// export interface MemeSwipeSection {
//   normalMemeSwipe: ScoreItem;
//   unidirectionalMemeSwipe: ScoreItem;
//   rageMemeSwipe: ScoreItem;
//   sectionSum: number;
//   maxSectionScore: number;
//   status: BehaviorScoreStatus;
// }

// export interface ProfileQualitySection {
//   matchAgeRange: ScoreItem;
//   facePhotoUpload: ScoreItem;
//   profileCompletion: ScoreItem;
//   sectionSum: number;
//   maxSectionScore: number;
//   status: BehaviorScoreStatus;
// }

// export interface TrustSafetySection {
//   profileVerificationSuccess: ScoreItem;
//   profileVerificationAttempts: ScoreItem;
//   profileReports: ScoreItem;
//   inappropriateMessage: ScoreItem;
//   sectionSum: number;
//   maxSectionScore: number;
//   status: BehaviorScoreStatus;
// }

// export interface SectionWiseScores {
//   memeSwipe: MemeSwipeSection;
//   profileQuality: ProfileQualitySection;
//   trustSafety: TrustSafetySection;
// }
// export interface RecentImpactsResponse {
//   event: RecentImpacts;
//   checklistScore?: string;
//   checklistState: string;
//   tileText: string;
//   highlightedWords: string[];
// }
// export interface BehaviorScoreData {
//   userBehaviourScore: number;
//   sectionWiseScores: SectionWiseScores;
//   recentImpacts: RecentImpactsResponse[];
//   dosAndDonts?: DosAndDonts;
// }
// export interface DosAndDontItem {
//   title: string;
//   value: string;
// }

// export interface DosAndDontsRaw {
//   "Do's": DosAndDontItem[];
//   "Dont's": DosAndDontItem[];
// }

// export interface DosAndDonts {
//   dos: DosAndDontItem[];
//   donts: DosAndDontItem[];
// }

// export interface BehaviorScoreResponse {
//   success: boolean;
//   data: BehaviorScoreData;
// }

// // Raw API Response Types (snake_case as returned from backend)
// export interface ScoreItemRaw {
//   current_score: number;
//   improvable: number;
//   checklist_score: string;
//   checklist_state: string;
//   tile_text: string;
//   highlighted_words: string[];
// }

// export interface MemeSwipeSectionRaw {
//   normal_meme_swipe: ScoreItemRaw;
//   unidirectional_meme_swipe: ScoreItemRaw;
//   rage_meme_swipe: ScoreItemRaw;
//   section_sum: number;
//   max_section_score: number;
//   status: BehaviorScoreStatus;
// }

// export interface ProfileQualitySectionRaw {
//   match_age_range: ScoreItemRaw;
//   face_photo_upload: ScoreItemRaw;
//   profile_completion: ScoreItemRaw;
//   section_sum: number;
//   max_section_score: number;
//   status: BehaviorScoreStatus;
// }

// export interface TrustSafetySectionRaw {
//   profile_verification_success: ScoreItemRaw;
//   profile_verification_attempts: ScoreItemRaw;
//   profile_reports: ScoreItemRaw;
//   inappropriate_message: ScoreItemRaw;
//   section_sum: number;
//   max_section_score: number;
//   status: BehaviorScoreStatus;
// }

// export interface RecentImpactsRaw {
//   event: RecentImpacts;
//   checklist_score: string;
//   checklist_state: string;
//   tile_text: string;
//   highlighted_words: string[];
// }

// export interface SectionWiseScoresRaw {
//   meme_swipe: MemeSwipeSectionRaw;
//   profile_quality: ProfileQualitySectionRaw;
//   trust_safety: TrustSafetySectionRaw;
// }

// export interface BehaviorScoreDataRaw {
//   user_behaviour_score: number;
//   section_wise_scores: SectionWiseScoresRaw;
//   recent_impact?: RecentImpactsRaw[];
//   dos_and_donts?: DosAndDontsRaw;
// }

// export interface BehaviorScoreRawResponse {
//   success: boolean;
//   data: BehaviorScoreDataRaw;
// }

// const convertDosAndDonts = (raw: DosAndDontsRaw): DosAndDonts => ({
//   dos: raw["Do's"] || [],
//   donts: raw["Dont's"] || [],
// });

// export const convertBehaviorScoreResponse = (
//   rawResponse: BehaviorScoreRawResponse
// ): BehaviorScoreResponse => {
//   const convertScoreItem = (raw: ScoreItemRaw): ScoreItem => ({
//     currentScore: raw.current_score,
//     improvable: raw.improvable,
//     checklistScore: raw.checklist_score,
//     checklistState: raw.checklist_state,
//     tileText: raw.tile_text,
//     highlightedWords: raw.highlighted_words,
//   });

//   const convertMemeSwipeSection = (
//     raw: MemeSwipeSectionRaw
//   ): MemeSwipeSection => ({
//     normalMemeSwipe: convertScoreItem(raw.normal_meme_swipe),
//     unidirectionalMemeSwipe: convertScoreItem(raw.unidirectional_meme_swipe),
//     rageMemeSwipe: convertScoreItem(raw.rage_meme_swipe),
//     sectionSum: raw.section_sum,
//     maxSectionScore: raw.max_section_score,
//     status: raw.status,
//   });

//   const convertProfileQualitySection = (
//     raw: ProfileQualitySectionRaw
//   ): ProfileQualitySection => ({
//     matchAgeRange: convertScoreItem(raw.match_age_range),
//     facePhotoUpload: convertScoreItem(raw.face_photo_upload),
//     profileCompletion: convertScoreItem(raw.profile_completion),
//     sectionSum: raw.section_sum || 0,
//     maxSectionScore: raw.max_section_score,
//     status: raw.status,
//   });

//   const convertTrustSafetySection = (
//     raw: TrustSafetySectionRaw
//   ): TrustSafetySection => ({
//     profileVerificationSuccess: convertScoreItem(
//       raw.profile_verification_success
//     ),
//     profileVerificationAttempts: convertScoreItem(
//       raw.profile_verification_attempts
//     ),
//     profileReports: convertScoreItem(raw.profile_reports),
//     inappropriateMessage: convertScoreItem(raw.inappropriate_message),
//     sectionSum: raw.section_sum,
//     maxSectionScore: raw.max_section_score,
//     status: raw.status,
//   });
//   const convertRecentImpactsSection = (
//     raw: RecentImpactsRaw[]
//   ): RecentImpactsResponse[] => {
//     return raw.map((item) => {
//       return {
//         event: item.event,
//         checklistScore: item.checklist_score,
//         checklistState: item.checklist_state,
//         tileText: item.tile_text,
//         highlightedWords: item.highlighted_words,
//       };
//     });
//   };
//   return {
//     success: rawResponse.success,
//     data: {
//       userBehaviourScore: Math.round(
//         rawResponse.data?.user_behaviour_score || 0
//       ),
//       sectionWiseScores: {
//         memeSwipe: convertMemeSwipeSection(
//           rawResponse.data?.section_wise_scores?.meme_swipe
//         ),
//         profileQuality: convertProfileQualitySection(
//           rawResponse.data?.section_wise_scores?.profile_quality
//         ),
//         trustSafety: convertTrustSafetySection(
//           rawResponse.data?.section_wise_scores?.trust_safety
//         ),
//       },
//       recentImpacts: convertRecentImpactsSection(
//         rawResponse.data?.recent_impact || []
//       ),
//       dosAndDonts: convertDosAndDonts(
//         rawResponse.data?.dos_and_donts || { "Do's": [], "Dont's": [] }
//       ),
//     },
//   };
// };

// // Helper type for individual section types
// export type BehaviorScoreSection =
//   | MemeSwipeSection
//   | ProfileQualitySection
//   | TrustSafetySection;

// // Type for section names
// export type SectionName = keyof SectionWiseScores;

// // Type for score item names within each section
// export type MemeSwipeScoreItem = keyof Omit<
//   MemeSwipeSection,
//   'sectionSum' | 'status'
// >;
// export type ProfileQualityScoreItem = keyof Omit<
//   ProfileQualitySection,
//   'sectionSum' | 'status'
// >;
// export type TrustSafetyScoreItem = keyof Omit<
//   TrustSafetySection,
//   'sectionSum' | 'status'
// >;
