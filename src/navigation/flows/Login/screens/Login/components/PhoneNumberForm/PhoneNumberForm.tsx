import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Button, DogeContainer, StyledText, TextField } from '@components';

import { Logger } from '@utils';
import { getFormattedNumberString } from '../../utils';

import styles from './styles';

import type { CountryCodeChipProps, Props } from './types';
import { useToast } from '@providers';

const NUMBER_PLACEHOLDER = '000-000-0000';
const NUMBER_LENGTH = NUMBER_PLACEHOLDER.length;

const PhoneNumberForm = ({ countryCode, onSubmit }: Props) => {
  const showToast = useToast();
  const [number, setNumber] = useState('');
  const [isInvalid, setIsInvalid] = useState(false);
  const [isButtonLoading, setIsButtonLoading] = useState(false);
  const [invalidFeedbackText, setInvalidFeedbackText] = useState(
    'You’ve entered wrong phone no.'
  );

  const resetInvalidState = () => setIsInvalid(false);

  const formatNumber = (inputNumber: string) => {
    setIsInvalid(false);

    // Don't format the number if the user is deleting or removing digits from it.
    const formattedNumber =
      number.length < inputNumber.length
        ? getFormattedNumberString(inputNumber)
        : inputNumber;

    setNumber(formattedNumber);
  };

  const saveNumber = async () => {
    try {
      if (number.length !== NUMBER_LENGTH) {
        setIsInvalid(true);
        return;
      }
      const phoneRegex = /^(\+\d{1,2}\s)?\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}$/g;
      if (!phoneRegex.test(number)) {
        setIsInvalid(true);
        return;
      }
      if (onSubmit) {
        setIsButtonLoading(true);
        await onSubmit(number);
      }
    } catch (error) {
      setIsInvalid(true);
      setInvalidFeedbackText(error.message);
      Logger.error({ error });
    } finally {
      setIsButtonLoading(false);
    }
  };
  const onCountryCodePress = () => {
    showToast({
      label: 'We are available in India, USA and Canada only',
      type: 'warning',
    });
  };
  const dogeMessage = isInvalid
    ? 'Uh-oh! Looks like the number you entered is invalid'
    : 'Hey, let’s get started with your phone number!';

  return (
    <DogeContainer message={dogeMessage} style={styles.dogeContainer}>
      <TextField
        dataDetectorTypes="phoneNumber"
        invalidFeedbackText={invalidFeedbackText}
        isInvalid={isInvalid}
        keyboardType="phone-pad"
        maxLength={NUMBER_LENGTH}
        placeholder={NUMBER_PLACEHOLDER}
        style={styles.inputField}
        textContentType="telephoneNumber"
        value={number}
        icon={
          <Pressable onPress={onCountryCodePress}>
            <CountryCodeChip isInvalid={isInvalid} value={countryCode} />
          </Pressable>
        }
        onChangeText={formatNumber}
        onFocus={resetInvalidState}
        onSubmitEditing={saveNumber}
      />
      <Button
        colorScheme="purple"
        isDisabled={number.length !== NUMBER_LENGTH}
        isLoading={isButtonLoading}
        label="Next"
        variant="primary"
        onPress={saveNumber}
      />
    </DogeContainer>
  );
};

const CountryCodeChip = ({ value }: CountryCodeChipProps) => {
  return (
    <View style={styles.countryCodeWrapper}>
      <StyledText variant="b1">{value}</StyledText>
    </View>
  );
};

export default PhoneNumberForm;
