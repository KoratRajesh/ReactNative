export interface Props {
  percentComplete: number;
  profilePicList: Array<string>;
  showPlusSignAfterPhotos?: boolean;
  widgetText: string;
}

export interface LockedAvatarProps {
  imageUrl?: string;
}

export interface ProgressBarProps {
  progress: number;
}
