export type Props = {
  onClose: () => void;
  title: string;
  type: 'SUPERLIKE' | 'COMPLIMENT' | 'TWO_X_MEMES' | 'SUBSCRIPTION' | '';
  body?: string;
  body2?: string;
};
