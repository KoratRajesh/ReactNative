export type HumanFaceReviewState =
  | 'APPROVED'
  | 'UNDER_REVIEW'
  | 'CHALLENGED'
  | 'NA'
  | 'PARTIAL_HUMAN_FACE'
  | 'NO_HUMAN_FACE'
  | 'REJECTED';

export type MsUploadSources = 'pose_verification';

type UserMedia = {
  mediaType: string; // remove it
  photoUrl: string;
  publicId?: string;
  cloudinaryPublicId?: string;
  externalSource?: string;
  externalId?: string;
  userMediaId: number; // change it to id
  humanFaceReviewState: HumanFaceReviewState;
};
export default UserMedia;
