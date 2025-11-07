export type Props = {
  compress?: number;
  navigateToPrevScreen: () => void;
  onTakePhoto: (uri: string) => void;
};
