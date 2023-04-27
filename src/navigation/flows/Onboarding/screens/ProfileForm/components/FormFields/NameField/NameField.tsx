import { forwardRef, useImperativeHandle, useState } from 'react';
import { View } from 'react-native';

import { Show, TextField, WavyTopContainer, WavyDivider } from '@components';
import KeyboardAccessoryView from '../../KeyboardAccessoryView';
import InputValue from '../../InputValue';

import styles from './styles';
import { colors, gridSystem } from '@foundation';

import type { FormFieldRef, Props } from '../types';
import type { UserDetailsFormFieldType } from '../../../types';

interface NameFieldProps extends Props<'NAME'> {
  onSubmit?: () => void;
}

const NameField = forwardRef<FormFieldRef<'NAME'>, NameFieldProps>(
  (
    {
      defaultValue = '',
      isFirstField = false,
      isInitiallyFocused = false,
      bottomSheetHeader,
      onEdit,
      onSubmit,
    },
    ref
  ) => {
    const [name, setName] = useState(defaultValue);

    const [isInvalid, setIsInvalid] = useState(false);
    const [isFocused, setIsFocused] = useState(isInitiallyFocused);

    useImperativeHandle(
      ref,
      () => ({
        blur: () => setIsFocused(false),
        focus: () => setIsFocused(true),
        getValue: () => name,
        setIsValid: (isValid) => setIsInvalid(!isValid),
        getIsValid: () => name.length > 0,
      }),
      [name]
    );

    const wavyContainerStyle = {
      paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    };
    const changeHandler = (newName: UserDetailsFormFieldType['NAME']) => {
      setName(newName);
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

    return (
      <Show
        fallback={<InputValue value={name} onPress={editHandler} />}
        when={isFocused}
      >
        <>
          <View style={styles.wrapper}>
            <Show when={!isFirstField}>
              <WavyDivider />
            </Show>
            <TextField
              autoFocus
              invalidFeedbackText="Name cannot be empty"
              isInvalid={isInvalid}
              label="My name is"
              placeholder="Enter name"
              testID="Onboarding-ProfileForm-NameTextFeild"
              value={name}
              onChangeText={changeHandler}
              onSubmitEditing={onSubmit}
            />
          </View>
          <KeyboardAccessoryView isVisible={isFocused}>
            <WavyTopContainer
              backgroundColor={colors.white}
              style={wavyContainerStyle}
            >
              {bottomSheetHeader}
            </WavyTopContainer>
          </KeyboardAccessoryView>
        </>
      </Show>
    );
  }
);

export default NameField;
