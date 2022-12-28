import { forwardRef, useImperativeHandle, useState } from 'react';

import {
  Condition,
  Divider,
  Stack,
  TextField,
  WavyTopContainer,
} from '@components';
import { KeyboardAccessoryView } from '../KeyboardAccessoryView';
import { InputValue } from '../InputValue';

import { colors, dimensions, gridSystem } from '@foundation';

import { FormFieldRef, Props } from './types';
import { UserDetailsFormFieldType } from '../../types';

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
      <Condition
        fallback={<InputValue value={name} onPress={editHandler} />}
        isTrue={isFocused}
      >
        <>
          <Stack gap={dimensions[3]}>
            {!isFirstField ? <Divider /> : null}
            <TextField
              autoFocus
              invalidFeedbackText="Name cannot be empty"
              isInvalid={isInvalid}
              label="My name is"
              placeholder="Enter name"
              value={name}
              onChangeText={changeHandler}
              onSubmitEditing={onSubmit}
            />
          </Stack>
          <KeyboardAccessoryView isVisible={isFocused}>
            <WavyTopContainer
              backgroundColor={colors.white}
              style={wavyContainerStyle}
            >
              {bottomSheetHeader}
            </WavyTopContainer>
          </KeyboardAccessoryView>
        </>
      </Condition>
    );
  }
);

export { NameField };
