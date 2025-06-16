import { Show, StyledText, TextField } from '@components';
import * as Haptics from 'expo-haptics';
import {
  RefObject,
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { TextInput, View } from 'react-native';
import Constants from 'expo-constants';

import Animated, {
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import { ErrorInfoIcon } from '@components/oasis/FormInputs/shared';
import { isValidDate } from '../../utils';
import { getAge } from '@utils';

import { styles } from './styles';

import type { Props } from './types';
import type { AgeRefProps } from '../../types';
import { dimensions } from '@foundation';
import { AnalyticsManager, EventEnum } from '@managers';

const MIN_AGE: number = Constants.expoConfig?.extra?.userMinAge;
const MAX_AGE: number = Constants.expoConfig?.extra?.userMaxAge;

const AgeInput = forwardRef<AgeRefProps, Props>(
  (
    {
      ageData,
      handleInvalidInput,
      setAgeData,
      maxAge = MAX_AGE,
      minAge = MIN_AGE,
    },
    ref
  ) => {
    const [isInvalid, setIsInvalid] = useState<boolean>(false);
    const [invalidFeedbackText, setInvalidFeedbackText] = useState(
      'Please enter a valid date'
    );

    const dayRef = useRef<TextInput>(null);
    const monthRef = useRef<TextInput>(null);
    const yearRef = useRef<TextInput>(null);

    const feedbackStyle = useAnimatedStyle(() => {
      return { opacity: withTiming(isInvalid ? 1 : 0) };
    });

    const isValidAge = useCallback((): boolean => {
      const { day, month, year } = ageData;
      let feedback = '';
      const isValid = isValidDate(day, month, year);
      if (!isValid) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        feedback = 'Please enter a valid age';
        AnalyticsManager.logEvent({
          eventType: EventEnum.OnboardingBasicDetails,
          eventName: 'Age Pop-Up Invalid Date',
          properties: { feedback, day, month, year },
        });
        setInvalidFeedbackText(feedback);
        return false;
      }
      const date = new Date(`${year}-${month}-${day}`);
      const age = getAge(date);
      if (age > maxAge || age < minAge) {
        feedback = `Age must be within ${minAge} and ${maxAge} years`;
        AnalyticsManager.logEvent({
          eventType: EventEnum.OnboardingBasicDetails,
          eventName: 'Age Pop-Up Invalid Date',
          properties: { feedback, day, month, year },
        });
        setInvalidFeedbackText(feedback);
        return false;
      }
      return true;
    }, [ageData, maxAge, minAge]);
    const removeSpecialCharactersAndNumbers = (string) => {
      const regex = /[`~!@#$%^&*()_|+\-=?;:'", .<>{}[\]\\/]/gi;
      if (regex.test(string)) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }
      return string.replace(regex, '');
    };
    const changeHandler = (
      field: string,
      value: string,
      maxLength: number,
      nextInputRef?: RefObject<TextInput>
    ) => {
      const newValue = removeSpecialCharactersAndNumbers(value);
      if (newValue.length === maxLength && nextInputRef) {
        nextInputRef.current?.focus();
      }

      setAgeData({ ...ageData, [field]: newValue });
      if (handleInvalidInput) {
        handleInvalidInput();
      }
    };

    useImperativeHandle(
      ref,
      () => {
        const { year, day, month } = ageData;
        return {
          getDob: () => new Date(`${year}-${month}-${day}`),
          getIsValid: () => isValidAge(),
          setIsValid: (isInvalid) => setIsInvalid(!isInvalid),
        };
      },
      [ageData, isValidAge]
    );
    useEffect(() => {
      if (dayRef.current) {
        dayRef.current.focus();
      }
    }, [dayRef]);
    return (
      <View style={styles.container}>
        <View style={styles.wrapper}>
          <View style={styles.innerWrapper}>
            <StyledText>Day</StyledText>
            <TextField
              ref={dayRef}
              autoFocus
              isInvalid={isInvalid}
              keyboardType="numeric"
              maxLength={2}
              placeholder="DD"
              textAlign="center"
              value={ageData.day}
              variant="experimental"
              onChangeText={(value) => changeHandler('day', value, 2, monthRef)}
            />
          </View>
          <View style={styles.innerWrapper}>
            <StyledText>Month</StyledText>
            <TextField
              ref={monthRef}
              isInvalid={isInvalid}
              keyboardType="numeric"
              maxLength={2}
              placeholder="MM"
              textAlign="center"
              value={ageData.month}
              variant="experimental"
              onChangeText={(value) =>
                changeHandler('month', value, 2, yearRef)
              }
            />
          </View>
          <View style={[styles.innerWrapper, { minWidth: dimensions[20] }]}>
            <StyledText>Year</StyledText>
            <TextField
              ref={yearRef}
              isInvalid={isInvalid}
              keyboardType="numeric"
              maxLength={4}
              placeholder="YYYY"
              textAlign="center"
              value={ageData.year}
              variant="experimental"
              onChangeText={(value) => changeHandler('year', value, 4)}
            />
          </View>
        </View>
        <Show when={isInvalid}>
          <Animated.View style={[styles.errorStack, feedbackStyle]}>
            <ErrorInfoIcon />
            <StyledText style={styles.feedbackText} variant="b2-m">
              {invalidFeedbackText}
            </StyledText>
          </Animated.View>
        </Show>
      </View>
    );
  }
);
export default AgeInput;
