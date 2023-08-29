export interface Props {
  onExceptionalReasonSelect: (reason: string) => void;
  onSubmit: (reason: string) => Promise<void>;
}
