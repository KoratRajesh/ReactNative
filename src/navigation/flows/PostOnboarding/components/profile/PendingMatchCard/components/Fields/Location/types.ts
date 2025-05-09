export type Props = {
  location?: string;
  variant: 'blue' | 'green';
  hometown?: string;
  showEmptyHometown?: boolean;
  onAddHometown?: () => void;
  likeThumbIcon?: JSX.Element;
};
