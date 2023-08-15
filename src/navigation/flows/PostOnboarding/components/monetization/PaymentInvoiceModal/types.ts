export type Props = {
  isModalVisible: boolean;
  onClose: () => void;
  title: string;
  type: 'SUPERLIKE' | 'COMPLIMENT' | 'TWO_X_MEMES' | 'SUBSCRIPTION' | '';
};
