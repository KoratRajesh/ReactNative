export interface SubmitProps {
  isUpdate: boolean;
  originalID?: number;
}

export type Props = {
  hideHeader?: boolean;
  onLayout?: (offset: number) => void;
};

export type AddPhotoRef = {
  onAddPhotos: (flow: 'normal' | 'verification') => void;
};
