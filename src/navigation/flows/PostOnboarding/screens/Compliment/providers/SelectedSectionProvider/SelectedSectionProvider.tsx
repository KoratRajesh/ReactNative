import { createContext, useState } from 'react';

import type { Props, ProviderSetter, ProviderValue } from './types';

const SelectedSectionValueContext = createContext<ProviderValue>(new Map());
const SelectedSectionSetterContext = createContext<ProviderSetter>(null);

const SelectedSectionProvider = ({ children, initialValue }: Props) => {
  const [confirmationValue, setConfirmationValue] = useState<ProviderValue>(
    initialValue ?? null
  );

  return (
    <SelectedSectionValueContext.Provider value={confirmationValue}>
      <SelectedSectionSetterContext.Provider value={setConfirmationValue}>
        {children}
      </SelectedSectionSetterContext.Provider>
    </SelectedSectionValueContext.Provider>
  );
};

export default SelectedSectionProvider;
export { SelectedSectionSetterContext, SelectedSectionValueContext };
