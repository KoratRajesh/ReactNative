export interface ProfilePicCardProps {
  sourceUri?: string | null;
  onComplete: () => void;
  onPicSelect: (imageUri: string) => void;
}
