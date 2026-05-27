export interface Props {
  onSend: (
    localImagePath: string,
    caption?: string,
    isViewOnce?: boolean
  ) => void;
  onPress?: () => void;
  onSelectPhotos?: () => void;
  multiplePhotosEnabled?: boolean;
  viewOnceEnabled?: boolean;
  withCaption?: boolean;
}
