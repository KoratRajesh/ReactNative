export interface Props {
  initialMaxAge?: number;
  initialMinAge?: number;
  onChange?: (minAge: number, maxAge: number) => void;
}
