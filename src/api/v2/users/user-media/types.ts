export interface UploadMediaPayload {
  authToken: string;
  isOnboarding: boolean;
  userMedia: {
    mediaType: string;
    photoUrl: string;
    userMediaId: number;
    publicId?: string;
    externalSource?: string;
    externalId?: string;
    caption?: string | null;
  }[];
}
