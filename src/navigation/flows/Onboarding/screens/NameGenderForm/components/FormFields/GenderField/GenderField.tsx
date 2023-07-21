import { forwardRef, useEffect, useImperativeHandle, useState } from 'react';
import { View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';

import { GenderCard, Show, StyledText } from '@components';

import styles from './styles';

import { RenderGender, Props } from './types';

import { ErrorInfoIcon } from '@components/oasis/FormInputs/shared';
import type { FormFieldRef } from '../../../types';
import { useUserDetailsQuery } from '@hooks';

const renderGenders: RenderGender = [
  { id: 1, name: 'Male' },
  { id: 2, name: 'Female' },
  { id: 3, name: 'Non-Binary' },
];
const GenderField = forwardRef<FormFieldRef<'GENDER'>, Props>(
  ({ defaultValue = '' }, ref) => {
    const [selectedGender, setSelectedGender] = useState(defaultValue);
    const [isInvalid, setIsInvalid] = useState(false);
    const feedbackStyle = useAnimatedStyle(() => {
      return { opacity: withTiming(isInvalid ? 1 : 0) };
    });
    const { data: userDetails } = useUserDetailsQuery();

    useEffect(() => {
      if (
        userDetails &&
        userDetails.firstName &&
        userDetails.firstName.length > 0 &&
        userDetails.gender
      ) {
        setSelectedGender(userDetails.gender);
      }
    }, [userDetails]);

    useImperativeHandle(
      ref,
      () => ({
        getValue: () => selectedGender,
        setIsValid: (isValid) => setIsInvalid(!isValid),
        getIsValid: () => selectedGender.length > 0,
      }),
      [selectedGender]
    );
    const renderedGenders = renderGenders.map((gender) => {
      const isSelected = selectedGender === gender.name;
      const selectGender = () => {
        setSelectedGender(gender.name);

        // Remove invalid state if selected value changes.
        if (isInvalid && !isSelected) {
          setIsInvalid(false);
        }
      };
      return (
        <GenderCard
          key={gender.id}
          gender={gender.name}
          isSelected={isSelected}
          onChange={selectGender}
        />
      );
    });

    return (
      <View style={styles.wrapper}>
        <View style={styles.innerWrapper}>
          <StyledText>I identify as</StyledText>
          <View style={styles.genderWrapper}>{renderedGenders}</View>
        </View>
        <Show when={isInvalid}>
          <Animated.View style={[styles.errorStack, feedbackStyle]}>
            <ErrorInfoIcon />
            <StyledText style={styles.feedbackText} variant="b2-m">
              Please select your gender
            </StyledText>
          </Animated.View>
        </Show>
      </View>
    );
  }
);

export default GenderField;
