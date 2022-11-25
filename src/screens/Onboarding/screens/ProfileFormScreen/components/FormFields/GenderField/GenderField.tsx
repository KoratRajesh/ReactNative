import { forwardRef, Fragment, useImperativeHandle, useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RawField, StyledText } from '@components';
import { BottomSheet } from '../../BottomSheet';
import { RadioTile } from '../../RadioTile';
import { InputValue } from '../../InputValue';

import { styles } from './styles';
import { dimensions } from '@foundation';

import { FormFieldRef, Props } from '../types';

type Value = string;

// TODO: Move this to expo-constants.
const GENDERS = ['Male', 'Female', 'Non-binary'];

const GenderField = forwardRef<FormFieldRef<Value>, Props<Value>>(
  (
    {
      defaultValue = '',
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

    const renderedTiles = GENDERS.map((gender, index) => {
      const isSelected = selectedGender === gender;
      const selectGender = () => {
        setSelectedGender(gender);

        // Remove invalid state if selected value changes.
        if (isInvalid && !isSelected) {
          setIsInvalid(false);
        }
      };

      const isNotLast = index !== GENDERS.length - 1;

      return (
        <Fragment key={gender}>
          <RadioTile
            isSelected={isSelected}
            label={gender}
            onPress={selectGender}
          />

          {isNotLast ? <View style={styles.divider} /> : null}
        </Fragment>
      );
    });

    const renderedField = isFocused ? (
      <RawField
        isFocused
        invalidFeedbackText="Gender cannot be empty"
        isInvalid={isInvalid}
        label="My gender is"
        placeholder="Select gender"
      >
        <StyledText variant="b1">{selectedGender}</StyledText>
      </RawField>
    ) : (
      <InputValue value={selectedGender} onPress={editHandler} />
    );

    return (
      <>
        {renderedField}
        <BottomSheet isVisible={isFocused} style={bottomSheetStyle}>
          {bottomSheetHeader}
          {renderedTiles}
          {bottomSheetContent}
        </BottomSheet>
      </>
    );
  }
);

export { GenderField };
