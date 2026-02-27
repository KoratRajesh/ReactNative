export type IPrompt = {
  prompt: string;
  response: string;
  originalIndex?: number;
};
export type Props = {
  index: number;
  type?: string;
  bioPromptResponses: IPrompt[];
};
