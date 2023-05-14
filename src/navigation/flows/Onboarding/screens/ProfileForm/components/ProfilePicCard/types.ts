export interface ProfilePicCardProps {
  sourceUri?: string;
  onComplete: () => void;
  onPicSelect: (imageUri: string) => void;
}
