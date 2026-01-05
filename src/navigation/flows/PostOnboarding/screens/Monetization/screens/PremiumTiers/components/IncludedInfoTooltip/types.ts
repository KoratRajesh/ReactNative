export type Props = {
  isVisible: boolean;
  onClose: () => void;
  title: string;
  description: string;
  position: { x: number; y: number };
};
