import { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import {
  NativeSyntheticEvent,
  Pressable,
  TextInput,
  TextInputFocusEventData,
  View,
} from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { SearchIcon } from '../Icon';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import type {
  Props,
  SearchBarRef,
  TextInputRef,
  TextInputWithCrossProps,
} from './types';
import FastImage from 'react-native-fast-image';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const SearchBar = forwardRef<SearchBarRef, Props>(
  ({ onBlur, onChangeText, onFocus, disabled = false, ...props }, ref) => {
    const focusAnimation = useSharedValue(0);
    const wrapperStyle = useAnimatedStyle(() => {
      return {
        backgroundColor: interpolateColor(
          focusAnimation.value,
          [0, 1],
          [colors.coolMint4, colors.coolMint4]
        ),
        borderColor: colors.steelBlue,
      };
    });

    const textInputRef = useRef<TextInput | null>(null);
    const focusInput = () => {
      textInputRef.current?.focus();
    };
    const clearText = () => {
      textInputRef.current?.clear();
      if (onChangeText) {
        onChangeText('');
      }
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

    useImperativeHandle(
      ref,
      () => ({
        blur: () => {
          textInputRef.current?.blur();
        },
        focus: () => {
          textInputRef.current?.focus();
        },
        clear: () => {
          textInputRef.current?.clear();
          if (onChangeText) {
            onChangeText('');
          }
        },
      }),
      [onChangeText]
    );

    return (
      <AnimatedPressable
        disabled={disabled}
        style={[styles.wrapper, wrapperStyle]}
        onPress={focusInput}
      >
        <SearchIcon color={colors.onyx} size={dimensions[4]} />
        <TextInputWithCross
          ref={textInputRef}
          disabled={disabled}
          onBlur={blurHandler}
          onChangeText={onChangeText}
          onCrossPress={clearText}
          onFocus={focusHandler}
          {...props}
        />
      </AnimatedPressable>
    );
  }
);

const TextInputWithCross = forwardRef<TextInputRef, TextInputWithCrossProps>(
  ({ value, onChangeText, onCrossPress, disabled, ...props }, ref) => {
    const [isNotEmpty, setIsNotEmpty] = useState((value?.length ?? 0) > 0);
    const crossPressHandler = () => {
      if (onCrossPress) {
        onCrossPress();
      }

      setIsNotEmpty(false);
    };

    const textInputRef = useRef<TextInput>(null);
    useImperativeHandle(
      ref,
      () => ({
        blur: () => {
          textInputRef.current?.blur();
        },
        focus: () => {
          textInputRef.current?.focus();
        },
        clear: () => {
          textInputRef.current?.clear();
          setIsNotEmpty(false);
        },
      }),
      []
    );

    const renderedCrossIcon = isNotEmpty ? (
      <Pressable onPress={crossPressHandler}>
        <FastImage
          source={require('@images/common/cross-circle.webp')}
          style={{ aspectRatio: 1, height: dimensions[5] }}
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
      <View style={styles.inputWrapper}>
        <TextInput
          ref={textInputRef}
          blurOnSubmit
          cursorColor={colors.lilacPurple}
          editable={!disabled}
          placeholderTextColor={colors.philippineGray}
          style={styles.input}
          value={value}
          onChangeText={textChangeHandler}
          {...props}
        />
        {renderedCrossIcon}
      </View>
    );
  }
);

export default SearchBar;
