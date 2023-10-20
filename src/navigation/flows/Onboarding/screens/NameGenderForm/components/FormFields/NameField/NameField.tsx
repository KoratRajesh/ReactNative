import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useState,
} from 'react';
import { View } from 'react-native';

import { StyledText, TextField } from '@components';

import styles from './styles';

import type { FormFieldRef, UserDetailsFormFieldType } from '../../../types';
import type { Props } from './types';
import { useUserDetailsQuery } from '@hooks';

interface NameFieldProps extends Props {
  onSubmit?: () => void;
}

const NameField = forwardRef<FormFieldRef<'NAME'>, NameFieldProps>(
  ({ defaultValue = '', onSubmit }, ref) => {
    const [name, setName] = useState(defaultValue);
    const { data: userDetails } = useUserDetailsQuery();
    const [isInvalid, setIsInvalid] = useState(false);
    const [invalidFeedbackText, setInvalidFeedbackText] = useState('');

    useEffect(() => {
      if (userDetails) {
        setName(userDetails.firstName);
      }
    }, [userDetails]);

    const isValidName = useCallback(() => {
      // const regex = /^[a-zA-Z]+(([',.-][a-zA-Z])?[a-zA-Z]*)*$/;
      const reservedWords = ['admin', 'root', 'system'];
      let feedback = '';

      if (!name || name.length === 0) {
        feedback = 'Please provide a name.';
        setInvalidFeedbackText(feedback);
        setIsInvalid(true);
        return false;
      }

      // if (!regex.test(name)) {
      //   feedback = 'Name cannot contain special characters, numbers and spaces';
      //   setInvalidFeedbackText(feedback);
      //   return false;
      // }

      if (reservedWords.includes(name.toLowerCase())) {
        feedback = 'Name cannot be a reserved word.';
        setInvalidFeedbackText(feedback);
        return false;
      }

      return true;
    }, [name]);
    useImperativeHandle(
      ref,
      () => ({
        getValue: () => name,
        setIsValid: (isValid) => setIsInvalid(!isValid),
        getIsValid: () => isValidName(),
      }),
      [name, isValidName]
    );

    const changeHandler = (newName: UserDetailsFormFieldType['NAME']) => {
      setName(newName);
      if (isInvalid) {
        setIsInvalid(false);
      }
    };
    return (
      <View style={styles.wrapper}>
        <StyledText>My first name is</StyledText>
        <TextField
          autoFocus
          invalidFeedbackText={invalidFeedbackText}
          isInvalid={isInvalid}
          placeholder="Your first name"
          value={name}
          variant="experimental"
          onChangeText={changeHandler}
          onSubmitEditing={onSubmit}
        />
      </View>
    );
  }
);

export default NameField;
