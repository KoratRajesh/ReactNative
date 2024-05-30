import { forwardRef, useEffect, useImperativeHandle, useState } from 'react';
import { Keyboard, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';

import { GenderCard, Show, StyledText } from '@components';

import styles from './styles';

import { Props } from './types';

import { ErrorInfoIcon } from '@components/oasis/FormInputs/shared';
import type { FormFieldRef } from '../../../types';
import { useFetchInitData, useUserDetailsQuery } from '@hooks';

const GenderField = forwardRef<FormFieldRef<'GENDER'>, Props>(
  (
    {
      defaultValue = '',
      onChangeGender = (val) => {
        console.log(val);
      },
    },
    ref
  ) => {
    const { data: genders } = useFetchInitData({
      select: (data) => data.gender,
    });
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
        onChangeGender(userDetails.gender);
        setSelectedGender(userDetails.gender);
      }
    }, [onChangeGender, userDetails]);

    useImperativeHandle(
      ref,
      () => ({
        getValue: () => selectedGender,
        setIsValid: (isValid) => setIsInvalid(!isValid),
        getIsValid: () => {
          if (selectedGender) {
            return selectedGender.length > 0;
          } else {
            return false;
          }
        },
        isCheckboxSelected: false,
      }),
      [selectedGender]
    );

    const renderedGenders = genders?.map((gender) => {
      const isSelected = selectedGender === gender;
      const selectGender = () => {
        onChangeGender(gender);
        setSelectedGender(gender);
        Keyboard.dismiss();
        // Remove invalid state if selected value changes.
        if (isInvalid && !isSelected) {
          setIsInvalid(false);
        }
      };
      return (
        <GenderCard
          key={gender}
          isOnboarding
          gender={gender}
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
