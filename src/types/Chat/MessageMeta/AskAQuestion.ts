import { CamelCasedPropertiesDeep } from 'type-fest';

interface Answer {
  /** @description ID of the user who sent the message. */
  sender_id: number;

  /** @description ID of the user who sent the message. */
  text: string;

  /** @description Epoch timestamp at which the answer was sent. */
  ts: number;
}

interface AskAQuestionRaw {
  /** @description Value of the answer to the given question. */
  a?: Array<Answer>;

  /** @description Value of the question */
  q: string;
}

interface AskAQuestion {
  /** @description Value of the answer to the given question. */
  answer: Array<CamelCasedPropertiesDeep<Answer>>;

  /** @description Value of the question */
  question: AskAQuestionRaw['q'];
}

export type { AskAQuestion, AskAQuestionRaw };
