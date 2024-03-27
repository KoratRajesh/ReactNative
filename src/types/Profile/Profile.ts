import type { Gender } from './Gender';
import type { Artist, WatchlistItem } from './interests';
import type MemeSeed from './MemeSeed';
import type ReviewState from './ReviewState';
import type { MatchReason } from '../Match';
import UserMedia from './UserMedia';
import Badge from './Badge';
import { Prompt } from './Prompt';

interface BaseProfile {
  artists?: Artist[];
  bio?: string;
  dob: Date;
  firstName: string;
  isNameHidden: boolean;
  gallery?: string[];
  gender: Gender;
  location?: string;
  memes?: string[];
  occupationalStatus: string;
  profilePhotoUrl: string;
  prompt?: string;
  pronouns?: string[];
  school?: string;
  height?: string;
  userId: number;
  userUuid: string;
  smokingHabit?: string;
  drinkingHabit?: string;
  bioPromptResponses: Prompt[];
  datingIntentions?: string;
  onboardingStatus?: string;
  religiousBelief?: string;
  badges: Badge[];
  userMedia: UserMedia[];
  work?: string;
  hometown?: string;
  languages?: string[];
  isProfileVerified: boolean;
}

interface MatchProfile extends BaseProfile {
  chatRoomId?: string;
  hasSchmoozed: boolean;
  humorMatchPercent: number;
  matchNote?: string;
  matchReasons: MatchReason[];
  memeSeeds: MemeSeed[];
  watchlist?: Omit<WatchlistItem, 'type'>[];
}

interface UserProfile extends BaseProfile {
  emailNotificationMeta: {
    isNotificationOn: boolean;
    altEmail: string;
  };
  activeChatroomCount: number;
  incognitoStatus: boolean;
  activeMatchesCount: number;
  fullFirstName: string;
  hasExpandedMatchesBracket: boolean;
  hasMatchesSlightlyAway: boolean;
  isDeleted: boolean;
  isOnboardingComplete: boolean;
  matchWithGenders: Gender[];
  matchWithMaxAge: number;
  profileCompletionPercentage?: number;
  matchWithMinAge: number;
  maxMatchDistance: number;
  reviewState: ReviewState;
  watchlist?: WatchlistItem[];
  isWhitelistedUser?: boolean;
  allowUxCamRecording: boolean;
  verificationState:
    | 'NA'
    | 'UNDER_REVIEW'
    | 'UNDER_REVIEW__FACE_NOT_MATCH'
    | 'UNDER_REVIEW__POSE_NOT_MATCH'
    | 'REJECTED__FACE_NOT_MATCH'
    | 'REJECTED__POSE_NOT_MATCH'
    | 'VERIFIED'
    | 'REJECTED'
    | 'OLD_PROFILE_PHOTO_REINSTATED';
  poseChallengeState: string;
  showVerificationModal?: boolean;
  showBadPhotoBlocker?: boolean;
  shouldForceVerify: boolean;
  hasApprovedGalleryMedia: boolean;
  hasAnySuccessfulProfileVerification: boolean;
  city: string;
  state: string;
  receivedProfileCompletionReward: boolean;
  poseChallengeLog: {
    url: string;
    poseChallengeState: 'REJECTED' | 'NA' | 'UNDER_REVIEW' | 'VERIFIED';
  };
  isInstagramLinked: boolean;
  humanFaceReviewState:
    | 'APPROVED'
    | 'UNDER_REVIEW'
    | 'CHALLENGED'
    | 'NA'
    | 'PARTIAL_HUMAN_FACE'
    | 'NO_HUMAN_FACE'
    | 'REJECTED';
  userLoginMethod: string;
  pauseStatus: boolean;
  isResetOperationPending: boolean;
  showRatingCard: boolean;
  allowClarityRecording: boolean;
}

export type { MatchProfile, UserProfile };
