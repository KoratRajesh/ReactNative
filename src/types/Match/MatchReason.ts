import type { CamelCasedPropertiesDeep } from 'type-fest';

interface MatchReasonRaw {
  content_url: string;
  post_id: number;
  title: string;

  /**
   * @description
   * Describes why the particular meme (provided via `content_url`) is a reason for match.
   */
  desc: string;
}

interface MatchReason
  extends CamelCasedPropertiesDeep<Omit<MatchReasonRaw, 'desc'>> {
  /**
   * @description
   * Describes why the particular meme (provided via `content_url`) is a reason for match.
   */
  description: string;
}

export type { MatchReason, MatchReasonRaw };
