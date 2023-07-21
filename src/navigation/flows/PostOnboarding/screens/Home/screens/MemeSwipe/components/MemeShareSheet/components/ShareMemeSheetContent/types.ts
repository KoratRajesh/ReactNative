export interface Props {
  data: {
    id: number;
    type: 'video' | 'image';
    shareUrl: string;
  };
  onContactsOpen: () => void;
  onSubmit: () => void;
}
