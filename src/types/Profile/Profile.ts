import type { MatchReason } from '../MatchReason';
import type { Gender } from './Gender';
import type { Artist, WatchlistItem } from './interests';
import type MemeSeed from './MemeSeed';
import type ReviewState from './ReviewState';

interface BaseProfile {
  artists?: Artist[];
  bio?: string;
  dob: Date;
  firstName: string;
  gallery?: string[];
  gender: Gender;
  location?: string;
  memes?: string[];
  profilePhotoUrl: string;
  prompt?: string;
  pronouns?: string[];
  school?: string;
  userId: number;
  work?: string;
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
}

export type { MatchProfile, UserProfile };
