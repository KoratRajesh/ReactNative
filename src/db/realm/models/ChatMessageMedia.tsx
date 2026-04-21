export type ChatMessageMediaSize = {
  width: number;
  height: number;
};

export const chatMediaSizeKey = (messageId: string) =>
  `chatMediaSize.${messageId}`;
