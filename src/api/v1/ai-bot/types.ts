export type AIChatroomRawResponse = {
  data: {
    is_feature_enabled: boolean;
    chatroom_details?: {
      chatroom_type: string;
      chatroom_meta?: {
        cupid: { chatroom_id: string; image: string };
        roast: {
          chatroom_id: string;
          image: string;
        };
        rant: {
          chatroom_id: string;
          image: string;
        };
        sexual_wellness: {
          chatroom_id: string;
          image: string;
        };
      };
    };
  };
};

export type GetUserPromptFeedbackRawResponse = {
  success: boolean;
  data: {
    feedback: string;
  };
};

export type GetUserPromptFeedbackPayload = {
  authToken: string;
  prompt: string;
  response: string;
};
