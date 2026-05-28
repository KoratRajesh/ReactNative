import { JSX } from 'react';
export type Props = {
  imageHeight: number;
  imageWidth: number;
  loop?: boolean;
  data: {
    photoId?: number;
    uri: string;
    contentBlurhash: string;
    caption?: string;
    isBlurred?: boolean;
  }[];
  modalTitle?: string;
  variant?: 'shadow' | 'normal';
  analyticsFn?: (index: number, showModalFn?: boolean) => void;
  onSnapToIndex?: (index: number) => void;
  showComplimentSection?: boolean;
  likeSectionButton?: (id: number) => JSX.Element;
  onPressPhoto?: (index: number) => void;
  otherUserName?: string;
  onAddPhotosQuickly?: () => void;
  onAddPhotos?: () => void;
  flowVariant?: 'blue' | 'green';
};

export type LockedPhotosNudgeProps = {
  u1PhotoCount: number;
  u2Name: string;
  onPress?: () => void;
};
