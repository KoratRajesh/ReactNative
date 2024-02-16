import { InvitedCrushDataRaw, InvitedCrushData } from '../types';

const crushDataTransformer = (data: InvitedCrushDataRaw): InvitedCrushData => {
  return {
    candidateDetails: data.candidate_details.map((candidate) => {
      return {
        chatroomId: candidate.chatroom_id,
        crushDetails: {
          description: candidate.crush_details.description,
          invitedDateMsg: candidate.crush_details.invited_date_msg,
          name: candidate.crush_details.name,
          providerMeta: candidate.crush_details.provider_meta,
        },
        name: candidate.name,
        profilePhoto: candidate.profile_photo,
        state: candidate.state,
      };
    }),
    totalCount: data.total_count,
  };
};

export default crushDataTransformer;
