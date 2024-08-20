import { createContext, useState } from 'react';

import type {
  Props,
  ScrollContextProviderSetter,
  ProviderValue,
} from './types';

const ScrollHandlerProviderValueContext = createContext<ProviderValue>(null);
const ScrollHandlerProviderSetterContext =
  createContext<ScrollContextProviderSetter>(null);

const ScrollHandlerProvider = ({ children }: Props) => {
  const [confirmationValue, setConfirmationValue] =
    useState<ProviderValue>(null);

  return (
    <ScrollHandlerProviderValueContext.Provider value={confirmationValue}>
      <ScrollHandlerProviderSetterContext.Provider value={setConfirmationValue}>
        {children}
      </ScrollHandlerProviderSetterContext.Provider>
    </ScrollHandlerProviderValueContext.Provider>
  );
};

export default ScrollHandlerProvider;
export {
  ScrollHandlerProviderSetterContext,
  ScrollHandlerProviderValueContext,
};
