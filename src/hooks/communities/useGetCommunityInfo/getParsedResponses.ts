import { Community, CommunityRaw } from './types';

import { transformRawMessage } from '@hooks/chatData/utils';
import { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';

const getParsedResponses = ({
  rawCollection,
}: {
  rawCollection: FirebaseFirestoreTypes.QuerySnapshot<FirebaseFirestoreTypes.DocumentData>;
}) => {
  const responses = [] as Community[];
  (rawCollection?.docs || []).forEach((doc) => {
    const rawResponse = doc.data() as CommunityRaw;
    const parsedCommunity = transformCommunity(rawResponse);
    responses.push(parsedCommunity);
  });
  return responses;
};
const transformCommunity = (communityRaw: CommunityRaw): Community => {
  const parsedLastMessage = communityRaw.last_message_details
    ? transformRawMessage({ rawMessage: communityRaw.last_message_details })
    : null;
  return {
    chatroomId: communityRaw.chatroom_id,
    activeCount: communityRaw.active_count,
    chatroomIdentifier: communityRaw.community_identifier,
    description: communityRaw.description,
    title: communityRaw.title,
    userPhotos: communityRaw.user_photos,
    lastMessageDetails: parsedLastMessage,
    mainImage: communityRaw.main_image ?? '',
    headerDescription: communityRaw.header_description ?? '',
    guidelineImage: communityRaw.guideline_image ?? '',
  };
};
export { getParsedResponses, transformCommunity };
