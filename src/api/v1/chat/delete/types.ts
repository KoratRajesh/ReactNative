/********************** DELETE MESSAGE API **********************/

interface DeleteMessageAPIRawPayload {
  chatroom_id: string;
  message_id: string;
}

interface DeleteMessageAPIPayload {
  abortSignal?: AbortSignal;
  authToken: string;
  chatRoomId: string;
  messageId: string;
}

type DeleteMessageAPIResponse = { success: boolean };

/********************** DELETE REACTION API **********************/

interface DeleteReactionAPIRawPayload {
  chatroom_id: string;
  message_id: string;
  reaction_id: number;
}

interface DeleteReactionAPIPayload {
  abortSignal?: AbortSignal;
  authToken: string;
  chatRoomId: string;
  messageId: string;
  reactionId: number;
}

type DeleteReactionAPIResponse = { success: boolean };

export {
  DeleteMessageAPIPayload,
  DeleteMessageAPIRawPayload,
  DeleteMessageAPIResponse,
  DeleteReactionAPIPayload,
  DeleteReactionAPIRawPayload,
  DeleteReactionAPIResponse,
};
