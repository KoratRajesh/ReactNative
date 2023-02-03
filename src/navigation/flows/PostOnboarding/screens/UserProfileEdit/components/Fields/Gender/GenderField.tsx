import { Fragment, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import Constants from 'expo-constants';
import { BottomSheetModal, useBottomSheetModal } from '@gorhom/bottom-sheet';

import {
  Button,
  EditIcon,
  RadioTile,
  Show,
  Stack,
  StyledText,
} from '@components';
import BottomSheet from '../../BottomSheet';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import { BottomSheetContentProps } from './types';

const GENDERS: string[] = Constants.expoConfig?.extra?.userGenders;

const GenderField = () => {
  // TODO: Integrate with backend.
  const genderFromData = 'Male';

  /**
   * TODO: Evaluate whether this state is needed since data when saved (mutated) will be
   * saved in the query cache at the same instance of time.
   */
  const [selectedGender, setSelectedGender] = useState(genderFromData);

  const bottomSheetRef = useRef<BottomSheetModal>(null);
  const openGenderBottomSheet = () => {
    bottomSheetRef.current?.present();
  };

  const updateGender = (gender: string) => {
    setSelectedGender(gender);

    // TODO: Add logic for updating gender data on backend.
  };

  return (
    <>
      <Pressable style={styles.wrapper} onPress={openGenderBottomSheet}>
        <StyledText variant="b1-m">{selectedGender}</StyledText>
        <View style={styles.iconWrapper}>
          <EditIcon color={colors.black} size={dimensions[3]} />
        </View>
      </Pressable>

      <BottomSheet ref={bottomSheetRef} name="genderSheet">
        <BottomSheetContent
          selectedValue={selectedGender}
          onSave={updateGender}
        />
      </BottomSheet>
    </>
  );
};

const BottomSheetContent = ({
  selectedValue,
  onSave,
}: BottomSheetContentProps) => {
  const [selectedGender, setSelectedGender] = useState(selectedValue);
  const { dismiss } = useBottomSheetModal();

  const saveGenderAndCloseSheet = () => {
    dismiss('genderSheet');
    onSave(selectedGender);
  };

  const renderedOptions = GENDERS.map((gender, index) => {
    const isSelected = gender === selectedGender;
    const isNotLast = index !== GENDERS.length - 1;

    const selectGender = () => {
      setSelectedGender(gender);
    };

    return (
      <Fragment key={gender}>
        <RadioTile
          isSelected={isSelected}
          label={gender}
          onPress={selectGender}
        />

        <Show when={isNotLast}>
          <View style={styles.divider} />
        </Show>
      </Fragment>
    );
  });

  return (
    <Stack gap={dimensions[2.5]} style={styles.optionsWrapper}>
      <View>{renderedOptions}</View>
      <Button
        colorScheme="purple"
        label="Save"
        variant="primary"
        onPress={saveGenderAndCloseSheet}
      />
    </Stack>
  );
};

export default GenderField;
