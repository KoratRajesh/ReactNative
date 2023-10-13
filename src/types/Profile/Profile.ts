import type { Gender } from './Gender';
import type { Artist, WatchlistItem } from './interests';
import type MemeSeed from './MemeSeed';
import type ReviewState from './ReviewState';
import type { MatchReason } from '../Match';
import UserMedia from './UserMedia';
import Badge from './Badge';

interface BaseProfile {
  artists?: Artist[];
  bio?: string;
  dob: Date;
  firstName: string;
  gallery?: string[];
  gender: Gender;
  location?: string;
  memes?: string[];
  occupationalStatus: string;
  profilePhotoUrl: string;
  prompt?: string;
  pronouns?: string[];
  school?: string;
  userId: number;
  userUuid: string;

  badges: Badge[];
  userMedia: UserMedia[];
  work?: string;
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
  activeChatroomCount: number;
  activeMatchesCount: number;
  hasExpandedMatchesBracket: boolean;
  hasMatchesSlightlyAway: boolean;
  isDeleted: boolean;
  isOnboardingComplete: boolean;
  matchWithGenders: Gender[];
  matchWithMaxAge: number;
  matchWithMinAge: number;
  maxMatchDistance: number;
  reviewState: ReviewState;
  watchlist?: WatchlistItem[];
  isWhitelistedUser?: boolean;
  ugcHandleName?: string;
  allowUxCamRecording: boolean;
  verificationState:
    | 'NA'
    | 'UNDER_REVIEW'
    | 'VERIFIED'
    | 'REJECTED'
    | 'OLD_PROFILE_PHOTO_REINSTATED';
  poseChallengeState: string;
  showVerificationModal?: boolean;
  shouldForceVerify: boolean;
  hasApprovedGalleryMedia: boolean;
  hasAnySuccessfulProfileVerification: boolean;
  city: string;
  state: string;
  userLoginMethod: string;
}

export type { MatchProfile, UserProfile };
