import { Community, CommunityRaw } from './types';

import { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';
import { transformRawMessage } from '@hooks/chatData/utils';

const getParsedResponses = ({
  rawCollection,
}: {
  rawCollection: FirebaseFirestoreTypes.QuerySnapshot<FirebaseFirestoreTypes.DocumentData>;
}) => {
  const responses = [] as Community[];
  rawCollection.docs.forEach((doc) => {
    const rawResponse = doc.data() as CommunityRaw;
    const parsedLastMessage = rawResponse.last_message_details
      ? transformRawMessage({ rawMessage: rawResponse.last_message_details })
      : null;
    const parsedResponse: Community = {
      chatroomId: rawResponse.chatroom_id,
      activeCount: rawResponse.active_count,
      chatroomIdentifier: rawResponse.chatroom_identifier,
      description: rawResponse.description,
      title: rawResponse.title,
      userPhotos: rawResponse.user_photos,
      lastMessageDetails: parsedLastMessage,
      mainImage: rawResponse.main_image ?? '',
      headerDescription: rawResponse.header_description ?? '',
      isNew: rawResponse.is_new ?? false,
    };
    responses.push(parsedResponse);
  });
  return responses;
};

export { getParsedResponses };
