export interface ProfilePicCardProps {
  sourceUri?: string;
  buttonHandler: () => void;
  picState: 'noImage' | 'uploading' | 'approved' | 'rejected' | undefined;
}
