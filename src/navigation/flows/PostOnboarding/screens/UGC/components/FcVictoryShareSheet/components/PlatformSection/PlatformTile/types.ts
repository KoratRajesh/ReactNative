export interface Props {
  title: string;
  onPress: () => void;
  bookmarkChild?: JSX.Element | null;
  customTitle?: string;
}
