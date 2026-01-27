import { OtherProfile, Prompt } from '@types';

interface Props {
  userData: OtherProfile;
  onSuccess: () => void;
}

interface CardWithDataProps {
  userId: number;
  onSuccess: () => void;
}

export type { CardWithDataProps, Props };

export type MatchFeedbackData = {
  artist_ids: number[];
  bio_prompt_responses: Prompt[];
  drinking_habit: string;
  height: string;
  hometown: string;
  languages: string[];
  match_compatibility: boolean;
  movie_ids: number[];
  school: string[];
  tv_show_ids: number[];
  ugc_memes_ids: number[];
  user_media_ids: number[];
  user_meme_insights_ids: number[];
  work: string;
  dating_intentions: string;
  movies: boolean;
  user_interest_ids: number[];
};
