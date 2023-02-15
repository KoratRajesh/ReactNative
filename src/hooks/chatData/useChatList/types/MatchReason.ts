export interface MatchReasonRaw {
  content_url: string;
  post_id: number;
  title: string;

  /**
   * @description
   * Describes why the particular meme (provided via `content_url`) is a reason for match.
   */
  desc: string;
}
