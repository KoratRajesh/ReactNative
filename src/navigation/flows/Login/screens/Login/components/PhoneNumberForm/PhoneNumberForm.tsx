import { useState } from 'react';
import { View } from 'react-native';

import {
  Button,
  DogeContainer,
  Stack,
  StyledText,
  TextField,
} from '@components';

import { Logger } from '@utils';
import { getFormattedNumberString } from '../../utils';

import styles from './styles';
import { dimensions } from '@foundation';

import { CountryCodeChipProps, Props } from './types';

const NUMBER_PLACEHOLDER = '000-000-0000';
const NUMBER_LENGTH = NUMBER_PLACEHOLDER.length;

const PhoneNumberForm = ({ countryCode, onSubmit }: Props) => {
  const [number, setNumber] = useState('');
  const [isInvalid, setIsInvalid] = useState(false);
  const [isButtonLoading, setIsButtonLoading] = useState(false);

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

      if (onSubmit) {
        setIsButtonLoading(true);
        await onSubmit(number);
      }
    } catch (error) {
      Logger.error({ error });
    } finally {
      setIsButtonLoading(false);
    }
  };

  const dogeMessage = isInvalid
    ? 'Uh-oh! Looks like the number you entered is invalid'
    : 'Hey, let’s get started with your phone number!';

  return (
    <DogeContainer message={dogeMessage} style={styles.dogeContainer}>
      <Stack gap={dimensions[7]}>
        <TextField
          dataDetectorTypes="phoneNumber"
          icon={<CountryCodeChip isInvalid={isInvalid} value={countryCode} />}
          invalidFeedbackText="You’ve entered wrong phone no."
          isInvalid={isInvalid}
          keyboardType="phone-pad"
          maxLength={NUMBER_LENGTH}
          placeholder={NUMBER_PLACEHOLDER}
          style={styles.inputField}
          textContentType="telephoneNumber"
          value={number}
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
      </Stack>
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
