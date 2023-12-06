import { AnimationObject } from 'lottie-react-native/lib/typescript/LottieView.types';

export type Props = {
  step: number;
  metaText: string;
  lottie: string | AnimationObject | { uri: string } | undefined;
};
