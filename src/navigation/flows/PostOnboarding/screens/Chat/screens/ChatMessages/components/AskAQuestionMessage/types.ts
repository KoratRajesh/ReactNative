import { AskAQuestion } from '@types';

export interface Props {
  data: AskAQuestion;
  messageId: string;
  chatroomId: string;
}

export interface AnswerProps {
  question: string;
  onSave: (answer: string) => void;
}
