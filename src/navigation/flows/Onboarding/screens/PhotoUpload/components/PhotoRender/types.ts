import { TransformedData } from '../../useSelectedGalleryPhotos';

export type Props = {
  selectedPhotos: Map<string, TransformedData>;
  onPressPlusBotton: () => void;
  removePhoto: (transformData: TransformedData) => void;
};

export type CrossButtonProps = {
  onPress: () => void;
};

export type PlusButtonProps = {
  onPressPlusBotton: () => void;
  picState: TransformedData;
};

export type RenderCardProps = {
  photoData: TransformedData;
  removePhoto: (transformData: TransformedData) => void;
  onPressPlusBotton: () => void;
};
