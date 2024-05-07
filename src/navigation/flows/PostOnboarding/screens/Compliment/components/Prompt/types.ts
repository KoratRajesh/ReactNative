import { Compliment } from '@types';
export type IPrompt = {
  prompt: string;
  response: string;
};
export type Props = {
  index: number;
  reactToMatch: (compliment: Compliment) => void;
  bioPromptResponses: IPrompt[];
};
