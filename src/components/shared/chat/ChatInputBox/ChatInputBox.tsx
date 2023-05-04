import { isValidElement, useRef, useState } from 'react';
import {
  NativeSyntheticEvent,
  Platform,
  Pressable,
  TextInput,
  TextInputFocusEventData,
  View,
} from 'react-native';

import {
  IconButton,
  InnerShadowView,
  SendIcon,
  Show,
  ThunderBoltIcon,
} from '../../../oasis';

import styles from './styles';
import { colors, dimensions, innerShadows } from '@foundation';

import type { Props } from './types';

const ChatInputBox = ({
  children,
  otherRenderedMessageOptions,
  onSend,
  onBlur,
  onChangeText,
  onFocus,
  ...props
}: Props) => {
  const [isFocused, setIsFocused] = useState(false);
  const focusHandler = (
    event: NativeSyntheticEvent<TextInputFocusEventData>
  ) => {
    setIsFocused(true);
    if (onFocus) {
      onFocus(event);
    }
  };
  const blurHandler = (
    event: NativeSyntheticEvent<TextInputFocusEventData>
  ) => {
    setIsFocused(false);
    if (onBlur) {
      onBlur(event);
    }
  };

  const [isTextEmpty, setIsTextEmpty] = useState(true);
  const textValueRef = useRef('');
  const textChangeHandler = (text: string) => {
    textValueRef.current = text;
    setIsTextEmpty(text.length === 0);
    if (onChangeText) {
      onChangeText(text);
    }
  };

  const hasHeader = isValidElement(children);
  const isIceBreakerButtonVisible = isTextEmpty && !hasHeader;
  const isBoxLessRounded = hasHeader || !isTextEmpty;
  const boxShadow = isBoxLessRounded
    ? innerShadows['zero']
    : innerShadows['sm'];

  const textInputRef = useRef<TextInput>(null);

  const sendTextMessage = () => {
    if (textInputRef.current && textValueRef.current.length > 0) {
      textInputRef.current.blur();
      textInputRef.current.clear();
      onSend(textValueRef.current);
    }
  };

  return (
    <InnerShadowView
      shadowOffset={boxShadow}
      style={{
        ...styles.box,
        ...(isBoxLessRounded ? styles.lessRoundedBox : null),
        ...(hasHeader ? styles.replyBox : null),
      }}
    >
      {children}
      <View
        style={[styles.boxContent, isFocused ? styles.focusedBoxContent : null]}
      >
        {/* Icebreaker button */}
        {/**
         * TODO: Evaluate whether this should be included in this component. Can be made
         * composable.
         */}
        <Show when={isIceBreakerButtonVisible}>
          <IconButton
            colorScheme="yellow"
            icon={<ThunderBoltIcon size={dimensions[4]} />}
            size="md"
          />
        </Show>

        {/* Text input */}
        <View
          style={[
            styles.inputWrapper,
            hasHeader ? null : styles.nonReplyInputWrapper,
          ]}
        >
          <TextInput
            ref={textInputRef}
            multiline
            placeholder="Type a message..."
            placeholderTextColor={colors.dGray}
            style={isFocused ? styles.input : styles.inputPlaceholder}
            onBlur={blurHandler}
            onChangeText={textChangeHandler}
            onFocus={focusHandler}
            {...Platform.select({
              ios: {
                textAlignVertical: 'center',
                verticalAlign: 'middle',
              },
            })}
            {...props}
          />
        </View>

        {/* Right side icons */}
        <Show fallback={otherRenderedMessageOptions} when={!isTextEmpty}>
          <Pressable style={styles.sendButton} onPress={sendTextMessage}>
            <SendIcon color={colors.vampireBlack} size={dimensions[6]} />
          </Pressable>
        </Show>
      </View>
    </InnerShadowView>
  );
};

export default ChatInputBox;
