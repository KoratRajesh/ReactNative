export interface Props {
  data: {
    id: number;
    type: 'image' | 'video';
    shareUrl: string;
  };
  onSubmit: () => void;
}
