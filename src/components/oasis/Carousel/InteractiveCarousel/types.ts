export type Props = {
  paginationEnabled?: boolean;
  imageHeight: number;
  imageWidth: number;
  loop?: boolean;
  data: {
    uri: string;
    contentBlurhash: string;
  }[];
  modalTitle?: string;
  variant?: 'shadow' | 'normal';
  analyticsFn?: (index: number, showModalFn?: boolean) => void;
  onSnapToIndex?: (index: number) => void;
  showComplimentSection?: boolean;
  likeSectionButton?: JSX.Element;
};
