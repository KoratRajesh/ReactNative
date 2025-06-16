import { createContext, useState } from 'react';

import type { Props, ProviderSetter, ProviderValue } from './types';

const IncognitoModalValueContext = createContext<ProviderValue>(false);
const IncognitoModalSetterContext = createContext<ProviderSetter>(null);

const IncognitoModalProvider = ({ children }: Props) => {
  const [showModal, setShowModal] = useState<ProviderValue>(false);

  return (
    <IncognitoModalValueContext.Provider value={showModal}>
      <IncognitoModalSetterContext.Provider value={setShowModal}>
        {children}
      </IncognitoModalSetterContext.Provider>
    </IncognitoModalValueContext.Provider>
  );
};

export default IncognitoModalProvider;
export { IncognitoModalSetterContext, IncognitoModalValueContext };
