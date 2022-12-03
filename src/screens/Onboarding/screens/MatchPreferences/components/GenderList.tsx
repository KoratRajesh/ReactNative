import { useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Constants from 'expo-constants';

import { BottomSheet, Button, Chip, Stack } from '@components';

import { useUserDetailsMutation } from '@hooks';

import { dimensions } from '@foundation';

const genders = Constants.expoConfig.extra.userMatchGenders;

const GenderList = () => {
  const { bottom } = useSafeAreaInsets();
  const bottomSheetStyle = {
    paddingBottom: Math.max(bottom, dimensions[6]),
    paddingTop: dimensions[7],
  };

  const [selectedGendersData, setSelectedGendersData] = useState(() => ({
    selectedGenders: new Set<string>(),
  }));
  const { selectedGenders } = selectedGendersData;
  const renderedGenders = genders.map((gender) => {
    const toggleGender = () =>
      setSelectedGendersData(({ selectedGenders: currSelectedGenders }) => {
        if (currSelectedGenders.has(gender)) {
          currSelectedGenders.delete(gender);
        } else {
          currSelectedGenders.add(gender);
        }

        return { selectedGenders: currSelectedGenders };
      });

    return (
      <Chip
        key={gender}
        isSelected={selectedGenders.has(gender)}
        label={gender}
        onChange={toggleGender}
      />
    );
  });

  const isButtonDisabled = selectedGenders.size === 0;
  const { isLoading, reset, mutate } = useUserDetailsMutation();
  const submitHandler = () => {
    reset();
    mutate({ matchWithGender: [...selectedGenders] });
  };

  return (
    <>
      <Stack direction="row" gap={dimensions[4]}>
        {renderedGenders}
      </Stack>
      <BottomSheet isVisible style={bottomSheetStyle}>
        <Button
          colorScheme="purple"
          isDisabled={isButtonDisabled}
          isLoading={isLoading}
          label="Take me Schmoozing"
          variant="primary"
          onPress={submitHandler}
        />
      </BottomSheet>
    </>
  );
};

export { GenderList };
