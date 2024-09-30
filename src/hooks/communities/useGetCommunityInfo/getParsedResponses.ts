import { Community, CommunityRaw } from './types';

import { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';

const getParsedResponses = ({
  rawCollection,
}: {
  rawCollection: FirebaseFirestoreTypes.QuerySnapshot<FirebaseFirestoreTypes.DocumentData>;
}) => {
  const responses = [] as Community[];
  rawCollection.docs.forEach((doc) => {
    const rawResponse = doc.data() as CommunityRaw;
    const parsedResponse: Community = {
      chatroomId: rawResponse.chatroom_id,
      activeCount: rawResponse.active_count,
      chatroomIdentifier: rawResponse.chatroom_identifier,
      description: rawResponse.description,
      title: rawResponse.title,
      userPhotos: rawResponse.user_photos,
    };
    responses.push(parsedResponse);
  });
  return responses;
};

export { getParsedResponses };
