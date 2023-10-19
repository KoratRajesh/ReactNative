import { useMemo, createContext, useState } from 'react';
import type { ProviderValue, ProviderSetter, Props } from './types';

export const UgcTagContext = createContext<ProviderValue | null>(null);
export const UgcTagSetterContext = createContext<ProviderSetter | null>(null);

const UgcTagContextProvider = ({ children }: Props) => {
  const [selectedCategories, setSelectedCategories] =
    useState<ProviderValue | null>({ categories: new Map() });

  const memoizedCategories = useMemo(
    () => selectedCategories,
    [selectedCategories]
  );

  return (
    <UgcTagContext.Provider value={memoizedCategories}>
      <UgcTagSetterContext.Provider value={setSelectedCategories}>
        {children}
      </UgcTagSetterContext.Provider>
    </UgcTagContext.Provider>
  );
};

export default UgcTagContextProvider;
