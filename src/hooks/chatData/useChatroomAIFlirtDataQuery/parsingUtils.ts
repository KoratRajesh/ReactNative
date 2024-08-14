import { AIFlirtResponse, AIFlirtResponseRaw } from './types';

import { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';

const getParsedResponses = ({
  rawCollection,
}: {
  rawCollection: FirebaseFirestoreTypes.QuerySnapshot<FirebaseFirestoreTypes.DocumentData>;
}) => {
  const responseMap: Record<string, AIFlirtResponse[]> = {};
  rawCollection.docs.forEach((doc) => {
    const rawResponse = doc.data() as AIFlirtResponseRaw;
    const parsedResponse: AIFlirtResponse = {
      chatroomId: rawResponse.chatroom_id,
      content: {
        image: rawResponse.content.image,
        text: rawResponse.content.text,
      },
      createdAt: rawResponse.created_at,
      messageId: rawResponse.message_id,
      pickupLineTone: rawResponse.pickup_line_tone,
      sender: rawResponse.sender,
      sessionId: rawResponse.session_id,
      updatedAt: rawResponse.updated_at,
    };
    if (!responseMap[rawResponse.pickup_line_tone]) {
      responseMap[rawResponse.pickup_line_tone] = [];
    }
    responseMap[rawResponse.pickup_line_tone].push(parsedResponse);
  });
  return responseMap;
};

const addResponseToMap = ({
  item,
  responseMap,
}: {
  item: AIFlirtResponse;
  responseMap: Record<string, AIFlirtResponse[]>;
}) => {
  const list = responseMap[item.pickupLineTone];
  if (!list) responseMap[item.pickupLineTone] = [];
  const comparator = (a, b) => b.createdAt - a.createdAt;

  // Find the correct position for the new item
  let left = 0;
  let right = list.length;
  while (left < right) {
    const mid = Math.floor((left + right) / 2);
    if (comparator(item, list[mid].createdAt) > 0) {
      right = mid;
    } else {
      left = mid + 1;
    }
  }

  // Insert the new item at the found position
  list.splice(left, 0, item);

  responseMap[item.pickupLineTone] = list;
};

const removeResponseFromMap = ({
  item,
  responseMap,
}: {
  item: AIFlirtResponse;
  responseMap: Record<string, AIFlirtResponse[]>;
}) => {
  const list = responseMap[item.pickupLineTone];
  if (!list) return;

  const newList = list.filter((a) => a.messageId !== item.messageId);

  responseMap[item.pickupLineTone] = newList;
  return responseMap;
};

const modifyResponseInMap = ({
  item,
  responseMap,
}: {
  item: AIFlirtResponse;
  responseMap: Record<string, AIFlirtResponse[]>;
}) => {
  const list = responseMap[item.pickupLineTone];
  if (!list) return [item];

  list.forEach((a) => {
    if (a.messageId === item.messageId) {
      return {
        ...item,
      };
    } else {
      return a;
    }
  });
  responseMap[item.pickupLineTone] = list;
  return responseMap;
};

export {
  getParsedResponses,
  addResponseToMap,
  removeResponseFromMap,
  modifyResponseInMap,
};
