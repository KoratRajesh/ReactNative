export type Prompt = {
  prompt: string;
  response: string;
  is_external?: boolean;
  /** Original index in the raw bio_prompt_responses array. Used to send the correct id to the AI compliment API. */
  originalIndex?: number;
};
