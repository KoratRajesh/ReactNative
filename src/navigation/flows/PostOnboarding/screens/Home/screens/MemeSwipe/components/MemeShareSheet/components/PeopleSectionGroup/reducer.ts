import type { ReducerPayload, ReducerState } from './types';

const reducer = (state: ReducerState, payload: ReducerPayload) => {
  switch (payload.type) {
    case 'chatRooms': {
      const newMap = new Map(state.chatRooms);
      if (newMap.has(payload.item.chatRoomId)) {
        newMap.delete(payload.item.chatRoomId);
      } else {
        newMap.set(payload.item.chatRoomId, payload.item);
      }
      return { ...state, chatRooms: newMap };
    }
    case 'contacts': {
      const newMap = new Map(state.contacts);
      if (newMap.has(payload.item.id)) {
        newMap.delete(payload.item.id);
      } else {
        newMap.set(payload.item.id, payload.item);
      }
      return { ...state, contacts: newMap };
    }
    case 'recents': {
      const newMap = new Map(state.recents);
      const userId = payload.item.internalShareMeta.shareWithUserId;
      if (newMap.has(userId)) {
        newMap.delete(userId);
      } else {
        newMap.set(userId, payload.item);
      }
      return { ...state, recents: newMap };
    }
    case 'communities': {
      const newMap = new Map(state.communities);
      if (newMap.has(payload.item.chatroomId)) {
        newMap.delete(payload.item.chatroomId);
      } else {
        newMap.set(payload.item.chatroomId, payload.item);
      }
      return { ...state, communities: newMap };
    }
    default:
      return state;
  }
};

export default reducer;
