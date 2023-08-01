import { ImageSource } from 'expo-image';

export type Props = {
  photo:
    | string
    | number
    | string[]
    | ImageSource
    | ImageSource[]
    | null
    | undefined;
};
