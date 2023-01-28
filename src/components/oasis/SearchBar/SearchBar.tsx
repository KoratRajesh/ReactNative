import { forwardRef, useRef, useState } from 'react';
import {
  NativeSyntheticEvent,
  Pressable,
  TextInput,
  TextInputFocusEventData,
} from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { CrossCircleIcon, SearchIcon } from '../Icon';
import Stack from '../Stack';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import { Props, TextInputWithCrossProps } from './types';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const SearchBar = ({ onBlur, onFocus, ...props }: Props) => {
  const focusAnimation = useSharedValue(0);
  const wrapperStyle = useAnimatedStyle(() => {
    return {
      backgroundColor: interpolateColor(
        focusAnimation.value,
        [0, 1],
        [colors.flashWhite, colors.titanWhite]
      ),
    };
  });

  const textInputRef = useRef<TextInput | null>(null);
  const focusInput = () => {
    textInputRef.current?.focus();
  };
  const clearText = () => {
    textInputRef.current?.clear();
  };

  const focusHandler = (
    event: NativeSyntheticEvent<TextInputFocusEventData>
  ) => {
    focusAnimation.value = withTiming(1);
    if (onFocus) {
      onFocus(event);
    }
  };
  const blurHandler = (
    event: NativeSyntheticEvent<TextInputFocusEventData>
  ) => {
    if (onBlur) {
      onBlur(event);
    }
    focusAnimation.value = withTiming(0);
  };

  return (
    <AnimatedPressable
      style={[styles.wrapper, wrapperStyle]}
      onPress={focusInput}
    >
      <Stack direction="row" gap={dimensions[2]} style={styles.row}>
        <SearchIcon color={colors.onyx} size={dimensions[4]} />
        <TextInputWithCross
          ref={textInputRef}
          onBlur={blurHandler}
          onCrossPress={clearText}
          onFocus={focusHandler}
          {...props}
        />
      </Stack>
    </AnimatedPressable>
  );
};

const TextInputWithCross = forwardRef<TextInput, TextInputWithCrossProps>(
  ({ value, onChangeText, onCrossPress, ...props }, ref) => {
    const [isNotEmpty, setIsNotEmpty] = useState((value?.length ?? 0) > 0);
    const crossPressHandler = () => {
      if (onCrossPress) {
        onCrossPress();
      }

      setIsNotEmpty(false);
    };

    const renderedCrossIcon = isNotEmpty ? (
      <Pressable onPress={crossPressHandler}>
        <CrossCircleIcon
          backgroundColor={colors.comicYellowLight}
          color={colors.vampireBlack}
          size={dimensions[5]}
        />
      </Pressable>
    ) : null;

    const textChangeHandler = (textValue: string) => {
      if (onChangeText) {
        onChangeText(textValue);
      }

      const isTextNotEmpty = textValue.length > 0;
      setIsNotEmpty(isTextNotEmpty);
    };

    return (
      <Stack direction="row" gap={dimensions[2]} style={styles.inputWrapper}>
        <TextInput
          ref={ref}
          blurOnSubmit
          cursorColor={colors.lilacPurple}
          placeholderTextColor={colors.philippineGray}
          style={styles.input}
          value={value}
          onChangeText={textChangeHandler}
          {...props}
        />
        {renderedCrossIcon}
      </Stack>
    );
  }
);

export default SearchBar;
