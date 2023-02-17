interface AskAQuestionRaw {
  /** @description Value of the answer to the given question. */
  a: Array<{
    /** @description ID of the user who sent the message. */
    sender: number;

    /** @description ID of the user who sent the message. */
    text: string;

    /** @description Epoch timestamp at which the answer was sent. */
    ts: number;
  }>;

  /** @description Value of the question */
  q: string;
}

export type { AskAQuestionRaw };
