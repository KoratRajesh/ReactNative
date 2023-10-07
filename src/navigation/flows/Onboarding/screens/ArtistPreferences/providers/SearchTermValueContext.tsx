import { Dispatch, SetStateAction, createContext, useState } from 'react';

import type { Props } from './types';

const SearchTermValueContext = createContext<string>('');
const SearchTermSetterContext = createContext<Dispatch<
  SetStateAction<string>
> | null>(null);

const SearchTermProvider = ({ children }: Props) => {
  const [confirmationValue, setConfirmationValue] = useState<string>('');

  return (
    <SearchTermValueContext.Provider value={confirmationValue}>
      <SearchTermSetterContext.Provider value={setConfirmationValue}>
        {children}
      </SearchTermSetterContext.Provider>
    </SearchTermValueContext.Provider>
  );
};

export default SearchTermProvider;
export { SearchTermSetterContext, SearchTermValueContext };
