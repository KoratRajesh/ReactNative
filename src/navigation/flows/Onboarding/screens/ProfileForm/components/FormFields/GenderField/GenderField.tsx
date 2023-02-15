import { forwardRef, Fragment, useImperativeHandle, useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Constants from 'expo-constants';
import {
  Divider,
  RawField,
  Show,
  StyledText,
  WavyBottomSheet,
} from '@schmoozedating/oasis';
import { dimensions } from '@schmoozedating/oasis/foundation';

import { RadioTile } from '@components';
import InputValue from '../../InputValue';

import styles from './styles';

import { FormFieldRef, Props } from '../types';

const genders: string[] = Constants.expoConfig?.extra?.userGenders;

const GenderField = forwardRef<FormFieldRef<'GENDER'>, Props<'GENDER'>>(
  (
    {
      defaultValue = '',
      isFirstField = false,
      isInitiallyFocused = false,
      bottomSheetContent,
      bottomSheetHeader,
      onEdit,
    },
    ref
  ) => {
    const [selectedGender, setSelectedGender] = useState(defaultValue);

    const [isInvalid, setIsInvalid] = useState(false);
    const [isFocused, setIsFocused] = useState(isInitiallyFocused);

    useImperativeHandle(
      ref,
      () => ({
        blur: () => setIsFocused(false),
        focus: () => setIsFocused(true),
        getValue: () => selectedGender,
        setIsValid: (isValid) => setIsInvalid(!isValid),
        getIsValid: () => selectedGender.length > 0,
      }),
      [selectedGender]
    );

    const { bottom } = useSafeAreaInsets();
    const bottomSheetStyle = { paddingBottom: Math.max(dimensions[9], bottom) };

    const editHandler = () => {
      if (onEdit) {
        onEdit();
      } else {
        setIsFocused(true);
      }
    };

    const renderedTiles = genders.map((gender, index) => {
      const isSelected = selectedGender === gender;
      const selectGender = () => {
        setSelectedGender(gender);

        // Remove invalid state if selected value changes.
        if (isInvalid && !isSelected) {
          setIsInvalid(false);
        }
      };

      const isNotLast = index !== genders.length - 1;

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

    const renderedFieldContent =
      selectedGender.length > 0 ? (
        <StyledText variant="b1">{selectedGender}</StyledText>
      ) : null;

    return (
      <>
        <Show
          fallback={<InputValue value={selectedGender} onPress={editHandler} />}
          when={isFocused}
        >
          <View style={styles.wrapper}>
            <Show when={!isFirstField}>
              <Divider />
            </Show>
            <RawField
              isFocused
              invalidFeedbackText="Gender cannot be empty"
              isInvalid={isInvalid}
              label="My gender is"
              placeholder="Select gender"
            >
              {renderedFieldContent}
            </RawField>
          </View>
        </Show>
        <WavyBottomSheet isVisible={isFocused} style={bottomSheetStyle}>
          {bottomSheetHeader}
          {renderedTiles}
          {bottomSheetContent}
        </WavyBottomSheet>
      </>
    );
  }
);

export default GenderField;
