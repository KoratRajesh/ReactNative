export type Props = {
  onReport: (string) => void;
  closeSheet: () => void;
  memeTags?: {
    id: number;
    name: string;
    tag_type_id: string | null;
  }[];
};
