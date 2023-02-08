import Gender from './Gender';
import { Artist, WatchlistItem } from './interests';
import ReviewState from './ReviewState';

type UserProfile = {
  activeChatroomCount: number;
  activeMatchesCount: number;
  artists?: Artist[];
  bio?: string;
  dob: Date;
  firstName: string;
  gallery?: string[];
  gender: Gender;
  isDeleted: boolean;
  isOnboardingComplete: boolean;
  matchWithGenders: Gender[];
  matchWithMaxAge: number;
  matchWithMinAge: number;
  memes?: string[];
  profilePhotoUrl: string;
  prompt?: string;
  pronouns?: string[];
  reviewState: ReviewState;
  school?: string;
  userId: number;
  watchlist?: WatchlistItem[];
  work?: string;
};

export default UserProfile;
