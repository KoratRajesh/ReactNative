export type SeedsAPIPayload = {
  abortSignal?: AbortSignal;
  authToken: string;
};

export type SeedRaw = {
  tag_id: number;
  image_url: string;
  tag_name: string;
  tag_title: string;
  tag_subtitle: string;
  is_followed: boolean;
  is_new: false;
};

export type SeedsAPIRawResponseItem = {
  header: string;
  seeds: [];
};

export type SeedsAPIRawResponse = {
  success: boolean;
  data: {
    meme_vibe: SeedRaw[];
    meme_language: SeedRaw[];
    meme_category: SeedRaw[];
    meme_interest: SeedRaw[];
  };
};
