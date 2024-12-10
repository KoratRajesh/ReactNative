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
      inputCategory: rawResponse.input_category,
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
  const list = responseMap[item.pickupLineTone] || [];

  const newList = [...list];

  const comparator = (a, b) => b.createdAt - a.createdAt;

  let left = 0;
  let right = newList.length;
  while (left < right) {
    const mid = Math.floor((left + right) / 2);
    if (comparator(item, newList[mid]) < 0) {
      right = mid;
    } else {
      left = mid + 1;
    }
  }

  newList.splice(left, 0, item);

  const newResponseMap = {
    ...responseMap,
    [item.pickupLineTone]: newList,
  };

  return newResponseMap;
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
  const newMap = { ...responseMap };

  // Check if the list exists for the given pickupLineTone
  const list = newMap[item.pickupLineTone] || [];

  // Create a new list by mapping over the existing list and replacing the item if messageId matches
  const updatedList = list.map((a) =>
    a.messageId === item.messageId ? { ...item } : a
  );

  // Return the updated map with the modified list
  const finalMap = {
    ...newMap,
    [item.pickupLineTone]: updatedList,
  };

  return finalMap;
};
export {
  getParsedResponses,
  addResponseToMap,
  removeResponseFromMap,
  modifyResponseInMap,
};
