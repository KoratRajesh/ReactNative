import { ChatAssistantResponse, ChatAssistantResponseRaw } from './types';

import { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';

const getParsedResponses = ({
  rawCollection,
}: {
  rawCollection: FirebaseFirestoreTypes.QuerySnapshot<FirebaseFirestoreTypes.DocumentData>;
}) => {
  const responses = [] as ChatAssistantResponse[];
  rawCollection.docs.forEach((doc) => {
    const rawResponse = doc.data() as ChatAssistantResponseRaw;
    const parsedResponse: ChatAssistantResponse = {
      chatroomId: rawResponse.chatroom_id,
      content: {
        image: rawResponse.content.image,
        text: rawResponse.content.text,
      },
      createdAt: rawResponse.created_at,
      messageId: rawResponse.message_id,
      sender: rawResponse.sender,
      sessionId: rawResponse.session_id,
      updatedAt: rawResponse.updated_at,
    };
    responses.push(parsedResponse);
  });
  return responses;
};

const addResponseToList = ({
  item,
  responseList,
}: {
  item: ChatAssistantResponse;
  responseList: ChatAssistantResponse[];
}) => {
  const list = responseList || [];
  console.log(responseList);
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

  return newList;
};

const removeResponseFromList = ({
  item,
  responseList,
}: {
  item: ChatAssistantResponse;
  responseList: ChatAssistantResponse[];
}) => {
  const list = [...responseList];
  if (!list) return;

  const newList = list.filter((a) => a.messageId !== item.messageId);

  return newList || [];
};

const modifyResponseInList = ({
  item,
  responseList,
}: {
  item: ChatAssistantResponse;
  responseList: ChatAssistantResponse[];
}) => {
  // Check if the list exists for the given pickupLineTone
  const list = [...responseList] || [];

  // Create a new list by mapping over the existing list and replacing the item if messageId matches
  const updatedList = list.map((a) =>
    a.messageId === item.messageId ? { ...item } : a
  );

  // Return the updated map with the modified list

  return updatedList;
};
export {
  getParsedResponses,
  addResponseToList,
  removeResponseFromList,
  modifyResponseInList,
};
