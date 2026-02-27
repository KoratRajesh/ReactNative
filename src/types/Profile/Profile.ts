import type { Artist, WatchlistItem } from './interests';

import { FlowName } from '@api/v1/auth/types';
import { VerificationState } from '@api/v2/users/profiles/types';
import type { MatchReason } from '../Match';
import Badge from './Badge';
import type { Gender } from './Gender';
import type MemeSeed from './MemeSeed';
import { Prompt } from './Prompt';
import type ReviewState from './ReviewState';
import UserMedia from './UserMedia';
import { UserInterest } from '@types';

interface BaseProfile {
  artists?: Artist[];
  badges: Badge[];
  bio?: string;
  bioPromptResponses: Prompt[];
  datingIntentions?: string;
  dob: Date;
  drinkingHabit?: string;
  firstName: string;
  gallery?: string[];
  gender: Gender;
  height?: string;
  hometown?: string;
  isNameHidden: boolean;
  isProfileVerified: boolean;
  languages?: string[];
  location?: string;
  memes?: string[];
  occupationalStatus: string;
  onboardingStatus?: string;
  profilePhotoUrl: string;
  prompt?: string;
  pronouns?: string[];
  religiousBelief?: string;
  school?: string;
  smokingHabit?: string;
  userId: number;
  userMedia: UserMedia[];
  userUuid: string;
  work?: string;
  userBio?: Prompt;
  allPrompts?: Prompt[];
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
  activeChatroomCount: number;
  activeMatchesCount: number;
  allowUxCamRecording: boolean;
  city: string;
  emailNotificationMeta: {
    isNotificationOn: boolean;
    altEmail: string;
  };
  fullFirstName: string;
  hasAnySuccessfulProfileVerification: boolean;
  hasApprovedGalleryMedia: boolean;
  hasExpandedMatchesBracket: boolean;
  hasMatchesSlightlyAway: boolean;
  humanFaceReviewState:
    | 'APPROVED'
    | 'UNDER_REVIEW'
    | 'CHALLENGED'
    | 'NA'
    | 'PARTIAL_HUMAN_FACE'
    | 'NO_HUMAN_FACE'
    | 'REJECTED';
  incognitoStatus: boolean;
  isDeleted: boolean;
  isInstagramLinked: boolean;
  isOnboardingComplete: boolean;
  isResetOperationPending: boolean;
  isWhitelistedUser?: boolean;
  matchWithGenders: Gender[];
  matchWithMaxAge: number;
  matchWithMinAge: number;
  maxMatchDistance: number;
  pauseStatus: boolean;
  poseChallengeLog: {
    url: string;
    poseChallengeState: 'REJECTED' | 'NA' | 'UNDER_REVIEW' | 'VERIFIED';
  };
  poseChallengeState: string;
  profileCompletionPercentage?: number;
  receivedProfileCompletionReward: boolean;
  retryVerificationAfterTs: number;
  reviewState: ReviewState;
  shouldForceVerify: boolean;
  showBadPhotoBlocker?: boolean;
  showRatingCard: boolean;
  showVerificationModal?: boolean;
  state: string;
  userLoginMethod: string;
  verificationState: VerificationState;
  watchlist?: WatchlistItem[];
  hasEnabledReadReceipts: boolean;
  communityHandleName?: string;
  obfuscatedReferrerId?: string;
  onboardingCompletedAt?: string;
  memeSeedItems?: MemeSeed[];
  profileCreatedAt?: string;
  matchCity?: string;
  matchLocationLat?: number;
  matchLocationLon?: number;
  flowName?: FlowName;
  dobTs?: string;
  interests?: UserInterest[];
  sunsign?: string;
}

export type { MatchProfile, UserProfile };
