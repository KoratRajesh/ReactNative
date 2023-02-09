import { Fragment, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import Constants from 'expo-constants';
import { useBottomSheetModal } from '@gorhom/bottom-sheet';

import {
  BottomSheet,
  BottomSheetRef,
  Button,
  EditIcon,
  RadioTile,
  Show,
  Stack,
  StyledText,
} from '@components';

import { useToast } from '@providers';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import { BottomSheetContentProps } from './types';
import { Gender } from '@types';

const GENDERS: string[] = Constants.expoConfig?.extra?.userGenders;

const GenderField = () => {
  const { data: gender = '' } = useUserDetailsQuery({
    select: (userData) => userData.gender,
    notifyOnChangeProps: ['data'],
  });

  const showToast = useToast();
  const { mutate } = useUserDetailsMutation({
    onError: () => {
      showToast({
        label: 'Failed to save gender. Please try again later.',
        type: 'warning',
      });
    },
  });
  const changeGender = (newGender: Gender) => mutate({ gender: newGender });

  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const openGenderBottomSheet = () => {
    bottomSheetRef.current?.present();
  };

  return (
    <>
      <Pressable style={styles.wrapper} onPress={openGenderBottomSheet}>
        <StyledText variant="b1-m">{gender}</StyledText>
        <View style={styles.iconWrapper}>
          <EditIcon color={colors.black} size={dimensions[3]} />
        </View>
      </Pressable>

      <BottomSheet ref={bottomSheetRef} name="genderSheet">
        <BottomSheetContent selectedValue={gender} onSave={changeGender} />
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
