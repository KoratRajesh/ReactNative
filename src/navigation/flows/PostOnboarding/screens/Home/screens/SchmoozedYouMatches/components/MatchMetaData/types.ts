export type Props = {
  name: string;
  dob: Date;
  humorMatchPercentage: number;
  isVerified: boolean;
  compliment: string;
  isSuperLiked: boolean;
  hasUserAction: boolean;
  showOtherInfoList?: boolean;
  activityStatus?: string | null;
  matchProfileHighlights?: { iconUrl: string; text: string }[];
};
