import { WidgetProgressBarState } from '@api/v3/matches/types';

export interface Props {
  percentComplete: number;
  profilePicList: Array<string>;
  progressBarDetails?: WidgetProgressBarState;
}

export interface LockedAvatarProps {
  imageUrl?: string;
}

export interface ProgressBarProps {
  progress: number;
}
