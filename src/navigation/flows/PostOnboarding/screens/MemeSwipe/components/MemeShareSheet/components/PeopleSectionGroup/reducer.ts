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
      if (state[payload.type].has(payload.item.userId)) {
        state[payload.type].delete(payload.item.userId);
      } else {
        state[payload.type].set(payload.item.userId, payload.item);
      }
      break;
  }

  return { ...state };
};

export default reducer;
