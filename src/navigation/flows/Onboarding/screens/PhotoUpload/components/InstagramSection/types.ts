export type Props = {
  fromBottomSheet?: boolean;
  onLoginSuccess: (token: string) => void;
  isInstagramLinked: boolean;
  onSelectPhoto: () => void;
};
