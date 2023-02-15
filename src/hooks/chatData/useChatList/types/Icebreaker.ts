interface IcebreakerRawBase {
  /**
   * @description Title of the section.
   *
   * @remarks This value is rendered on UI as the heading.
   */
  heading_text: string;
}

interface InterestIceBreakerRaw extends IcebreakerRawBase {
  /** @description Text value of profile section to be higlighted in ice-breaker UI. */
  data: string;

  /** @description URL of the image to be displayed. */
  image_url: string;

  /**
   * @description type of icebreaker.
   *
   * @remarks This value is rendered on UI as the heading.
   */
  section: 'movie' | 'music';
}

interface ProfileImageIceBreakerRaw extends IcebreakerRawBase {
  /** @description URL of the image to be displayed. */
  image_url: string;

  /**
   * @description type of icebreaker.
   *
   * @remarks This value is rendered on UI as the heading.
   */
  section: 'gallery' | 'meme';
}

interface ProfileTextIceBreakerRaw extends IcebreakerRawBase {
  /** @description Text value of profile section to be higlighted in ice-breaker UI. */
  data: string;

  /**
   * @description type of icebreaker.
   *
   * @remarks This value is rendered on UI as the heading.
   */
  section: 'prompt' | 'school' | 'work';
}

export type IceBreakerRaw =
  | InterestIceBreakerRaw
  | ProfileImageIceBreakerRaw
  | ProfileTextIceBreakerRaw;
