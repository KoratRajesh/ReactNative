export type Props = {
  onPressReport: () => void;
  label: string;
  aiHelperCallback?: (type: AIHelperCallbackEnum) => void;
  type?:string;
};

export enum AIHelperCallbackEnum {
  EXPLAIN_TEXT = "EXPLAIN_TEXT",
  REPLY_TO_MESSAGE = "REPLY_TO_MESSAGE"
}