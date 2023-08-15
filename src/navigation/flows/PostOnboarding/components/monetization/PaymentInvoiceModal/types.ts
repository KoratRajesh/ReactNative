export type Props = {
  isModalVisible: boolean;
  onClose: () => void;
  metaText: string;
  title: string;
  type: 'SUPERLIKE' | 'COMPLIMENT' | 'TWO_X_MEMES' | 'SUBSCRIPTION';
};
