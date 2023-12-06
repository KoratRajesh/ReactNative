import { AnimationObject } from 'lottie-react-native/lib/typescript/LottieView.types';

export type ILottie =
  | string
  | AnimationObject
  | {
      uri: string;
    }
  | undefined;
export type Props = {
  title: string;
  isLoading: boolean;
  onSubmit: () => void;
  assets: {
    title: JSX.Element;
    metaText: string;
    lottie: ILottie;
  }[];
};
