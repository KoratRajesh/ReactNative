import { Fragment, useRef, useState } from 'react';
import { View } from 'react-native';
import { useBottomSheetModal } from '@gorhom/bottom-sheet';

import {
  BaseButton,
  BottomSheet,
  BottomSheetRef,
  RadioTile,
  Show,
  StyledText,
} from '@components';

import { useToast } from '@providers';
import {
  useFetchInitData,
  useUserDetailsMutation,
  useUserDetailsQuery,
} from '@hooks';

import styles from './styles';

import type { BottomSheetContentProps } from './types';
import type { Gender } from '@types';
import { BasicDetailsTile } from '../../BasicDetailsTile';
import { AnalyticsManager, EventEnum } from '@managers';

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
  const changeGender = (newGender: Gender) => {
    mutate({ gender: newGender });
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfileGender,
      eventName: 'Save Button',
      properties: { gender: newGender },
    });
  };

  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const openGenderBottomSheet = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfile,
      eventName: 'Edit Gender Button',
    });
    bottomSheetRef.current?.present();
  };

  return (
    <>
      <BasicDetailsTile
        field={'Gender'}
        value={gender}
        onPress={openGenderBottomSheet}
      />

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
  const { data: genders } = useFetchInitData({
    select: (data) => data.matchWithGender,
  });

  const [selectedGender, setSelectedGender] = useState(selectedValue);
  const { dismiss } = useBottomSheetModal();

  const saveGenderAndCloseSheet = () => {
    dismiss('genderSheet');
    onSave(selectedGender);
  };

  const renderedOptions = genders?.map((gender, index) => {
    const isSelected = gender === selectedGender;
    const isNotLast = index !== genders?.length - 1;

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
    <View style={styles.optionsWrapper}>
      <StyledText variant="h4">Select your gender</StyledText>
      <View>{renderedOptions}</View>
      <BaseButton label="Save" onPress={saveGenderAndCloseSheet} />
    </View>
  );
};

export default GenderField;
