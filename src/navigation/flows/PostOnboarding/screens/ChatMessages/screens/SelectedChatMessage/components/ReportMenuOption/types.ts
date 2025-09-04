import { UserSentMessage } from '@types';

export type Props = {
  onPressReport: () => void;
  label: string;
  aiHelperCallback?: (type: AIHelperCallbackEnum) => void;
  type?: string;
  message?: UserSentMessage;
};

export enum AIHelperCallbackEnum {
  EXPLAIN_TEXT = 'EXPLAIN_TEXT',
  REPLY_TO_MESSAGE = 'REPLY_TO_MESSAGE',
  PERSONALIZE_TEXT = 'PERSONALISED_MESSAGE',
}
