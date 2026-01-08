import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { Platform, View } from 'react-native';

import { Show, StyledText, TextField, TickIcon } from '@components';

import { colors, dimensions } from '@foundation';
import { useUserDetailsQuery, useWelcomeApiQuery } from '@hooks';
import auth from '@react-native-firebase/auth';
import * as Haptics from 'expo-haptics';
import type { FormFieldRef, UserDetailsFormFieldType } from '../../../types';
import Checkbox from '../../Checkbox';
import styles from './styles';
import type { Props } from './types';

interface NameFieldProps extends Props {
  onSubmit?: () => void;
  onChange: (val: string) => void;
}

const NameField = forwardRef<FormFieldRef<'NAME'>, NameFieldProps>(
  ({ defaultValue = '', onSubmit, onChange }, ref) => {
    const [name, setName] = useState(defaultValue);
    const { data: userDetails } = useUserDetailsQuery();
    const [isInvalid, setIsInvalid] = useState(false);
    const [invalidFeedbackText, setInvalidFeedbackText] = useState('');
    const [showFeedbackText, setShowFeedbackText] = useState(false);
    const [isCheckboxSelected, setIsCheckboxSelected] = useState(false);
    const firstTimeRef = useRef(true);
    useEffect(() => {
      const firebaseUser = auth().currentUser;
      if (userDetails) {
        if (firstTimeRef.current) {
          firstTimeRef.current = false;
          setName(userDetails.fullFirstName);
          setIsCheckboxSelected(userDetails.isNameHidden ?? false);
        }
        onChange(userDetails.firstName);
      }
      if (firebaseUser) {
        if (firebaseUser && firebaseUser.displayName) {
          setName(firebaseUser.displayName.split(' ')[0]);
          onChange(firebaseUser.displayName.split(' ')[0]);
        }
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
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
        isCheckboxSelected,
      }),
      [name, isValidName, isCheckboxSelected]
    );
    const removeEmojis = (string) => {
      const regex = /\p{Emoji}/gu; // This regex matches all emojis
      if (regex.test(string)) {
        setShowFeedbackText(true);
        setTimeout(() => {
          setShowFeedbackText(false);
        }, 1500);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }
      return string.replace(regex, '');
    };

    const removeSpecialCharactersAndNumbers = (string) => {
      const regex = /[`~0-9!@#$%^&*()_|+\-=?;:'", .<>{}[\]\\/]/gi;
      if (regex.test(string)) {
        setShowFeedbackText(true);
        setTimeout(() => {
          setShowFeedbackText(false);
        }, 1500);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }
      return string.replace(regex, '');
    };

    const changeHandler = (newName: UserDetailsFormFieldType['NAME']) => {
      let newText = removeEmojis(newName);
      newText = removeSpecialCharactersAndNumbers(newText);
      setName(newText);
      onChange(newText);
      if (isInvalid) {
        setIsInvalid(false);
      }
    };
    const { data: welcomeData } = useWelcomeApiQuery();
    const isAdUser = welcomeData?.onboardingFlowInit === 'NEW';
    return (
      <View style={styles.wrapper}>
        <TextField
          autoFocus
          invalidFeedbackText={invalidFeedbackText}
          isInvalid={isInvalid}
          maxLength={20}
          placeholder="Your first name"
          value={name}
          variant="experimental"
          keyboardType={
            Platform.OS === 'ios' ? 'ascii-capable' : 'visible-password'
          }
          onChangeText={changeHandler}
          onSubmitEditing={onSubmit}
        />
        <Show when={showFeedbackText}>
          <StyledText
            variant="b2-m"
            style={{
              color: colors.semantics.cinnamonRed,
              marginTop: -dimensions[2],
            }}
          >
            You can only enter alphabets
          </StyledText>
        </Show>
        <View style={styles.checkbox}>
          <Checkbox
            icon={<TickIcon color={colors.common.white} />}
            isSelected={isCheckboxSelected}
            onPress={() => {
              setIsCheckboxSelected(!isCheckboxSelected);
            }}
          />
          <StyledText
            variant="b2-m"
            style={{
              color: isAdUser
                ? colors.typography.typoSecondary
                : colors.typography.onyx,
            }}
          >
            Show only the first letter on profile {'\n'}
            (💡: Ria shown as R)
          </StyledText>
        </View>
      </View>
    );
  }
);

export default NameField;
