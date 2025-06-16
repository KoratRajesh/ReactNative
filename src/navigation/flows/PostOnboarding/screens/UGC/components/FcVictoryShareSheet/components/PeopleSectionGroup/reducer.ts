import type { ReducerPayload, ReducerState } from './types';

const reducer = (state: ReducerState, payload: ReducerPayload) => {
  switch (payload.type) {
    case 'chatRooms':
      if (state[payload.type].has(payload.item.chatRoomId)) {
        state[payload.type].delete(payload.item.chatRoomId);
      } else {
        state[payload.type].set(payload.item.chatRoomId, payload.item);
      }
      break;
    case 'contacts':
      if (state[payload.type].has(payload.item.id)) {
        state[payload.type].delete(payload.item.id);
      } else {
        state[payload.type].set(payload.item.id, payload.item);
      }
      break;
    case 'recents':
      if (
        state[payload.type].has(payload.item.internalShareMeta.shareWithUserId)
      ) {
        state[payload.type].delete(
          payload.item.internalShareMeta.shareWithUserId
        );
      } else {
        state[payload.type].set(
          payload.item.internalShareMeta.shareWithUserId,
          payload.item
        );
      }
      break;
    case 'communities':
      if (state[payload.type].has(payload.item.chatroomId)) {
        state[payload.type].delete(payload.item.chatroomId);
      } else {
        state[payload.type].set(payload.item.chatroomId, payload.item);
      }
  }

  return { ...state };
};

export default reducer;
