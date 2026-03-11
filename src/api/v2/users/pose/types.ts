import { VerificationState } from '../profiles/types';

export type PhotoPoseArgs = {
  authToken: string;
  upload_id: string;
  url_meta: string;
  uploadToMsServer: boolean;
};

export type FetchSessionIdPayload = {
  authToken: string;
};

export type VerificationResponse = {
  data: {
    pose_challenge_log: {
      url: string;
      pose_challenge_state: 'REJECTED' | 'NA' | 'UNDER_REVIEW' | 'VERIFIED';
    };
    profile_verification_state: VerificationState;
    profile_completion_percentage: number;
  };
};

export type FetchSessionResultsPayload = {
  authToken: string;
  errorText?: string;
  sessionId: string;
};

export type FetchSessionIdResponse = {
  data: {
    session_id?: string;
  };
};
