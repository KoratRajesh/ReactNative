import type { CamelCasedPropertiesDeep } from 'type-fest';

// ************************ Raw Interface ************************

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

  /** @description type of icebreaker. */
  section: 'movie' | 'music';
}

interface ProfileImageIceBreakerRaw extends IceBreakerBaseRaw {
  image_url: string;
  section: 'gallery' | 'meme';
}

interface ProfileTextIceBreakerRaw extends IceBreakerBaseRaw {
  data: string;
  section: 'prompt' | 'school' | 'work';
}

type IceBreakerRaw =
  | InterestIceBreakerRaw
  | ProfileImageIceBreakerRaw
  | ProfileTextIceBreakerRaw;

// ******************** Transformed Interface ********************

interface InterestIceBreaker
  extends CamelCasedPropertiesDeep<Omit<InterestIceBreakerRaw, 'data'>> {
  /** @description Text value of profile section to be higlighted in ice-breaker UI. */
  label: string;
}

type ProfileImageIceBreaker =
  CamelCasedPropertiesDeep<ProfileImageIceBreakerRaw>;

interface ProfileTextIceBreaker
  extends CamelCasedPropertiesDeep<Omit<ProfileTextIceBreakerRaw, 'data'>> {
  label: string;
}

type IceBreaker =
  | InterestIceBreaker
  | ProfileImageIceBreaker
  | ProfileTextIceBreaker;

export type {
  IceBreaker,
  IceBreakerRaw,
  InterestIceBreaker,
  InterestIceBreakerRaw,
  ProfileImageIceBreaker,
  ProfileImageIceBreakerRaw,
  ProfileTextIceBreaker,
  ProfileTextIceBreakerRaw,
};
