export interface Props {
  initialValue?: string | null;
  onSelect: (prompt: string) => void;
  index: number;
}
