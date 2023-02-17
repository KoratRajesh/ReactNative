interface IceBreakerBaseRaw {
  /**
   * @description Title of the section.
   *
   * @remarks This value is rendered on UI as the heading.
   */
  heading_text: string;
}

interface InterestIceBreakerRaw extends IceBreakerBaseRaw {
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

interface ProfileImageIceBreakerRaw extends IceBreakerBaseRaw {
  /** @description URL of the image to be displayed. */
  image_url: string;

  /**
   * @description type of icebreaker.
   *
   * @remarks This value is rendered on UI as the heading.
   */
  section: 'gallery' | 'meme';
}

interface ProfileTextIceBreakerRaw extends IceBreakerBaseRaw {
  /** @description Text value of profile section to be higlighted in ice-breaker UI. */
  data: string;

  /**
   * @description type of icebreaker.
   *
   * @remarks This value is rendered on UI as the heading.
   */
  section: 'prompt' | 'school' | 'work';
}

type IceBreakerRaw =
  | InterestIceBreakerRaw
  | ProfileImageIceBreakerRaw
  | ProfileTextIceBreakerRaw;

export type { IceBreakerRaw };
