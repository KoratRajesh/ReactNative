export type SeedsAPIPayload = {
  abortSignal?: AbortSignal;
  authToken: string;
};

export type SeedsAPIRawResponseItem = {
  header: string;
  seeds: {
    id: number;
    name: string;
    is_followed: boolean;
  }[];
};

export type SeedsAPIRawResponse = {
  success: boolean;
  data: SeedsAPIRawResponseItem[];
};
