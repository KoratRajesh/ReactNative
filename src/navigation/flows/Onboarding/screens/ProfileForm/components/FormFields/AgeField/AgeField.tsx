import { forwardRef, useImperativeHandle, useState } from 'react';
import { Platform, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import DatePicker from 'react-native-date-picker';

import {
  RawField,
  Show,
  StyledText,
  WavyBottomSheet,
  WavyDivider,
} from '@components';
import InputValue from '../../InputValue';

import { getAge } from '@utils';

import styles from './styles';
import { colors, dimensions, gridSystem } from '@foundation';

import { FormFieldRef, Props } from '../types';
import { UserDetailsFormFieldType } from '../../../types';

interface AgeFieldProps extends Props<'AGE'> {
  minAge: number;
  maxAge: number;
}

const CURRENT_DATE = new Date();

const AgeField = forwardRef<FormFieldRef<'AGE'>, AgeFieldProps>(
  (
    {
      defaultValue = CURRENT_DATE,
      isFirstField = false,
      isInitiallyFocused = false,
      bottomSheetHeader,
      bottomSheetContent,
      minAge,
      maxAge,
      onEdit,
    },
    ref
  ) => {
    const [dob, setDob] = useState(defaultValue);
    const age = getAge(dob);

    const [isInvalid, setIsInvalid] = useState(false);
    const [isFocused, setIsFocused] = useState(isInitiallyFocused);

    useImperativeHandle(
      ref,
      () => ({
        blur: () => setIsFocused(false),
        focus: () => setIsFocused(true),
        getValue: () => {
          console.log(dob);
          return dob;
        },
        setIsValid: (isValid) => setIsInvalid(!isValid),
        getIsValid: () => {
          const age = getAge(dob);
          const isValid = age >= minAge && age <= maxAge;
          return isValid;
        },
      }),
      [dob, minAge, maxAge]
    );

    const { bottom } = useSafeAreaInsets();
    const bottomSheetStyle: ViewStyle = {
      gap: Platform.select({
        ios: dimensions[0],
        android: dimensions[3],
      }),
      paddingBottom: Math.max(bottom, dimensions[9]),
    };
    const datePickerStyle = {
      width: gridSystem.screenGrid.getWidthByColumns(6),
    };

    const changeHandler = (newDob: UserDetailsFormFieldType['AGE']) => {
      setDob(newDob);
      if (isInvalid) {
        setIsInvalid(false);
      }
    };

    const editHandler = () => {
      if (onEdit) {
        onEdit();
      } else {
        setIsFocused(true);
      }
    };

    const invalidAgeMessage = `Age must be within ${minAge} and ${maxAge} years`;

    return (
      <>
        <Show
          fallback={<InputValue value={age} onPress={editHandler} />}
          when={isFocused}
        >
          <View style={styles.wrapper}>
            <Show when={!isFirstField}>
              <WavyDivider />
            </Show>
            <RawField
              isFocused
              invalidFeedbackText={invalidAgeMessage}
              isInvalid={isInvalid}
              label="My age is"
              placeholder="Select DOB"
            >
              <StyledText
                testID="Onboarding-ProfileForm-AgeField-DOBField"
                variant="b1"
              >
                {age}
              </StyledText>
            </RawField>
          </View>
        </Show>
        <WavyBottomSheet isVisible={isFocused} style={bottomSheetStyle}>
          {bottomSheetHeader}
          <View>
            <DatePicker
              androidVariant="nativeAndroid"
              date={dob}
              mode="date"
              style={datePickerStyle}
              testID="Onboarding-ProfileForm-AgeField-DatePicker"
              textColor={colors.vampireBlack}
              onDateChange={changeHandler}
            />
            {bottomSheetContent}
          </View>
        </WavyBottomSheet>
      </>
    );
  }
);

export default AgeField;
