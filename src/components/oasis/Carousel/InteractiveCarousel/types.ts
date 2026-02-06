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
  flowVariant?: 'blue' | 'green';
};
