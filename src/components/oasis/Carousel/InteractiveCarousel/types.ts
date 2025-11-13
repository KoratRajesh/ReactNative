import { JSX } from 'react';
export type Props = {
  paginationEnabled?: boolean;
  imageHeight: number;
  imageWidth: number;
  loop?: boolean;
  data: {
    photoId?: number;
    uri: string;
    contentBlurhash: string;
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
};
