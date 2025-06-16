import { createContext, useState } from 'react';

import type {
  Props,
  ScrollContextProviderSetter,
  ProviderValue,
} from './types';
const SwipeHandlerProviderValueContext = createContext<ProviderValue>(null);
const SwipeHandlerProviderSetterContext =
  createContext<ScrollContextProviderSetter>(null);

const SwipeHandlerProvider = ({ children }: Props) => {
  const [data, setData] = useState<ProviderValue>(null);

  return (
    <SwipeHandlerProviderValueContext.Provider value={data}>
      <SwipeHandlerProviderSetterContext.Provider value={setData}>
        {children}
      </SwipeHandlerProviderSetterContext.Provider>
    </SwipeHandlerProviderValueContext.Provider>
  );
};

export default SwipeHandlerProvider;
export { SwipeHandlerProviderSetterContext, SwipeHandlerProviderValueContext };
