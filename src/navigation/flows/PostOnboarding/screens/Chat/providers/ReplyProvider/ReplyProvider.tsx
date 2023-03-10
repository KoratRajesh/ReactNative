import { createContext, Dispatch, useReducer } from 'react';
import type { EmptyObject } from 'type-fest';

import reducer from './reducer';

import type { Props, ReducerPayload, ReplyDetails } from './types';

const ReplyValueContext = createContext<ReplyDetails | EmptyObject | null>(
  null
);
const ReplySetterContext = createContext<Dispatch<ReducerPayload> | null>(null);

const ReplyProvider = ({ children }: Props) => {
  const [replyDetails, dispatch] = useReducer(reducer, {});

  return (
    <ReplySetterContext.Provider value={dispatch}>
      <ReplyValueContext.Provider value={replyDetails}>
        {children}
      </ReplyValueContext.Provider>
    </ReplySetterContext.Provider>
  );
};

export default ReplyProvider;
export { ReplySetterContext, ReplyValueContext };
