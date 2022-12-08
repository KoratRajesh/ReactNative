export interface Props {
  value: [number, number];
  onChange: (minAge: number, maxAge: number) => void;
}
