import { createContext, useState } from 'react';

import type { Props, ProviderSetter, ProviderValue } from './types';

const OTPConfirmationValueContext = createContext<ProviderValue>(null);
const OTPConfirmationSetterContext = createContext<ProviderSetter>(null);

const OTPConfirmationProvider = ({ children }: Props) => {
  const [confirmationValue, setConfirmationValue] =
    useState<ProviderValue>(null);

  return (
    <OTPConfirmationValueContext.Provider value={confirmationValue}>
      <OTPConfirmationSetterContext.Provider value={setConfirmationValue}>
        {children}
      </OTPConfirmationSetterContext.Provider>
    </OTPConfirmationValueContext.Provider>
  );
};

export default OTPConfirmationProvider;
export { OTPConfirmationSetterContext, OTPConfirmationValueContext };
