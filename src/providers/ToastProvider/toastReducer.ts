import type { ReducerPayload, RegisteredToastData } from './types';

const toastReducer = (
  state: RegisteredToastData[],
  payload: ReducerPayload
): RegisteredToastData[] => {
  switch (payload.type) {
    case 'ENQUE': {
      const randomId = Math.round(Math.random() * 1000);
      return [
        ...state,
        {
          ...payload.data,
          id: randomId,
        },
      ];
    }
    case 'DEQUE':
      return state.filter((toastData) => toastData.id !== payload.toastId);
  }
};

export default toastReducer;
