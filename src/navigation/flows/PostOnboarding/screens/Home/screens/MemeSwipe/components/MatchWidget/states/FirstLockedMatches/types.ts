export interface Props {
  percentComplete: number;
  profileList: Array<{ profilePicUrl: string }>;
}

export interface LockedAvatarProps {
  imageUrl?: string;
}

export interface ProgressBarProps {
  progress: number;
}
