import { Artist, Movie, TvShow, Watchlist } from './interests';
import ReviewState from './ReviewState';

type UserProfile = {
  activeChatroomCount: number;
  activeMatchesCount: number;
  artists: Artist[];
  bio: string;
  bioPromptAssetUrl: string;
  countryCode: string;
  dob: Date;
  firstName: string;
  gallery: string[];
  gender: string;
  isDeleted: boolean;
  isOnboardingComplete: boolean;
  matchWithGender: ('Male' | 'Non-Binary' | 'Female')[];
  matchWithMaxAge: number;
  matchWithMinAge: number;
  maxMatchDistance: number;
  memes: string[];
  movies: Movie[];
  profilePhotoUrl: string;
  prompt: string;
  pronouns: string[];
  reviewState: ReviewState;
  school: string;
  shouldShowRateUsPrompt: boolean;
  successfulMatchesCount: number;
  tvShows: TvShow[];
  userId: number;
  watchlist: Watchlist[];
  work: string;
};

export default UserProfile;
