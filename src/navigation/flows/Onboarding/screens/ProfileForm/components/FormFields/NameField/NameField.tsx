import { forwardRef, useImperativeHandle, useState } from 'react';
import { View } from 'react-native';
import {
  Divider,
  Show,
  TextField,
  WavyTopContainer,
} from '@schmoozedating/oasis';
import { colors, gridSystem } from '@schmoozedating/oasis/foundation';

import KeyboardAccessoryView from '../../KeyboardAccessoryView';
import InputValue from '../../InputValue';

import styles from './styles';

import { FormFieldRef, Props } from '../types';
import { UserDetailsFormFieldType } from '../../../types';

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
              <Divider />
            </Show>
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
