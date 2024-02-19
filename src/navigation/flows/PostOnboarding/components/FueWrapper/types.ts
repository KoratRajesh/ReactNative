import { AnimationObject } from 'lottie-react-native/lib/typescript/LottieView.types';

export type ILottie =
  | string
  | AnimationObject
  | {
      uri: string;
    }
  | undefined;
export type IAsset = {
  title: JSX.Element;
  metaText: JSX.Element | null;
  lottie: ILottie;
};
export type Props = {
  screen: 'match' | 'meme' | 'guide' | 'ugc';
  isLoading: boolean;
  onSubmit: () => void;
  assets: IAsset[];
};
