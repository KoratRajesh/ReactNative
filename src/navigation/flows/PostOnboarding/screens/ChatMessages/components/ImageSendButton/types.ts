export interface Props {
  onSend: (localImagePath: string) => void;
  onPress?: () => void;
  onSelectPhotos?: () => void;
}
