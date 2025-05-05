import { FastImageProps } from '@d11/react-native-fast-image';
import { assetMap } from './ProfessionField';

export type Props = {
  profession: {
    Work: string | undefined;
    College: string | undefined;
    'Languages I know': string | undefined;
    occupationalStatus: string;
  };
  variant: 'blue' | 'green';
};

export type FieldProps = {
  source: FastImageProps['source'];
  field?: keyof typeof assetMap;
  value: string;
};
export type DividerProps = {
  variant: 'blue' | 'green';
};
export type Fields = keyof typeof assetMap;
