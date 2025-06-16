export type Props = {
  sessionId: string;
  handleError: (error: string) => void;
  handleSuccess: (sessionId: string) => void;
};
