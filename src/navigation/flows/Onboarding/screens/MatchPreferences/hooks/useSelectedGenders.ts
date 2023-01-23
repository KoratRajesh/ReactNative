import { useState } from 'react';

const useSelectedGenders = (initialSelectedGenders: string[]) => {
  const [selectedGendersData, setSelectedGendersData] = useState(() => ({
    selectedGenders: new Set<string>(initialSelectedGenders),
  }));
  const { selectedGenders } = selectedGendersData;
  const toggleGender = (gender: string) => {
    setSelectedGendersData(({ selectedGenders: currSelectedGenders }) => {
      if (currSelectedGenders.has(gender)) {
        currSelectedGenders.delete(gender);
      } else {
        currSelectedGenders.add(gender);
      }

      return { selectedGenders: currSelectedGenders };
    });
  };

  return {
    selectedGenders,
    toggleGender,
  };
};

export default useSelectedGenders;
