import type { ToastData } from './types';

type Payload = {
  data: ToastData;
  type: 'ENQUE' | 'DEQUE';
};

const toastReducer = (state: ToastData[], payload: Payload) => {
  switch (payload.type) {
    case 'ENQUE':
      return [...state, payload.data];
    case 'DEQUE':
      return state.filter((toastData) => toastData !== payload.data);
  }
};

export default toastReducer;
