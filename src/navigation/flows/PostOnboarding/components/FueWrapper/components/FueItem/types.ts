import { AnimationObject } from 'lottie-react-native/lib/typescript/LottieView.types';

export type Props = {
  metaText: string;
  lottie: string | AnimationObject | { uri: string } | undefined;
  title: JSX.Element;
};
