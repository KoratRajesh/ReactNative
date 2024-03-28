export type Props = {
  onSuccess: () => void;
  mailPromptData: {
    icon: string;
    label: string;
  };
};
export type MutationSuccessCallbackProps = {
  alt_email: string;
  is_notification_on: boolean;
};
