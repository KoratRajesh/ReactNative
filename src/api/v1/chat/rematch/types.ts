/********************** REMATCH API **********************/

interface RematchAPIPayload {
  abortSignal?: AbortSignal;
  authToken: string;
  chatRoomId: string;
}

type RematchAPIResponse = {
  success: boolean;
  data: {
    updated_purchase_details: {
      items_available: {
        rematch: number;
      };
    };
    is_activated_now: boolean;
  };
};

export { RematchAPIPayload, RematchAPIResponse };
