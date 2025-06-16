export type FetchPreviewDataPayload = {
  url: string;
  authToken: string;
  source: string;
};
export type FetchPreviewDataResponse = {
  success: boolean;
  data?: {
    title: string;
    description: string;
    image: string;
    site_name: string;
    favicon: string;
    url: string;
  };
};
