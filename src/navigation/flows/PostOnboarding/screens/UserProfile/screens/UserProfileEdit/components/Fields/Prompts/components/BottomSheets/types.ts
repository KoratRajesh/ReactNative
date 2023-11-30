import { Prompt } from '@types';
import { Dispatch, SetStateAction } from 'react';

export type Props = {
  prompt: Prompt | undefined;
  setLocalPrompt: Dispatch<SetStateAction<Prompt | undefined>>;
  index: number;
};
