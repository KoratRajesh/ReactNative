export interface SubmitProps {
  isUpdate: boolean;
  originalID?: number;
}

export type Props = {
  onLayout?: (offset: number) => void;
};
