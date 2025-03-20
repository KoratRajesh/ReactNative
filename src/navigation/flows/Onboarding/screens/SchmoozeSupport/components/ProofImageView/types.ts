import { TransformedData } from '@navigation/flows/Common/ScreenWrappers/PhotoUploadWrapper/types';

export type RenderCardProps = {
  photoData: TransformedData;
  editPhoto: (transformData: TransformedData) => void;
  onPressPlusBotton: () => void;
  placeholderText: string;
  id?: string;
};

export type CrossButtonProps = {
  onPress: () => void;
};

export type EditButtonProps = {
  onPress: () => void;
};

export type PlusButtonProps = {
  onPressPlusBotton: () => void;
  picState: TransformedData;
};

export type PlaceholderProps = {
  placeholderText: string;
};
