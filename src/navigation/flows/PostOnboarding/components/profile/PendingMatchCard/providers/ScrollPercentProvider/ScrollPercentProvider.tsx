import { createContext, useState } from 'react';

import type { Props, ProviderSetter, ProviderValue } from './types';

const INITIAL_SCROLL = 0;
const ScrollPercentValueContext = createContext<ProviderValue>(INITIAL_SCROLL);
const ScrollPercentSetterContext = createContext<ProviderSetter>(null);

const ScrollPercentProvider = ({ children }: Props) => {
  const [scrollValue, setScrollValue] = useState<ProviderValue>(INITIAL_SCROLL);

  return (
    <ScrollPercentValueContext.Provider value={scrollValue}>
      <ScrollPercentSetterContext.Provider value={setScrollValue}>
        {children}
      </ScrollPercentSetterContext.Provider>
    </ScrollPercentValueContext.Provider>
  );
};

export default ScrollPercentProvider;
export { ScrollPercentSetterContext, ScrollPercentValueContext };
