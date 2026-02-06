export type Props = {
  removeCTA: () => void;
  updateCTA: () => void;
  previewCTA: () => void;
  captionCTA: () => void;
  showRemove: boolean;
  captionState: 'ADD' | 'UPDATE' | 'NONE';
};
