import { VerificationState } from '@api/v2/users/profiles/types';

export type HumanFaceReviewState =
  | 'APPROVED'
  | 'UNDER_REVIEW'
  | 'CHALLENGED'
  | 'NA'
  | 'PLACEHOLDER'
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
  isVerified: boolean;
  verificationState: VerificationState;
  caption?: string | null;
};
export default UserMedia;
