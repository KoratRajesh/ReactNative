import type { ChatInputboxRef, Props } from './types';
import { InnerShadowView, Show } from '@components';
import {
  NativeSyntheticEvent,
  Platform,
  Pressable,
  TextInput,
  TextInputChangeEventData,
  TextInputFocusEventData,
  View,
} from 'react-native';
import { colors, innerShadows } from '@foundation';
import {
  forwardRef,
  isValidElement,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';

import FastImage from 'react-native-fast-image';
import styles from './styles';
import { useReply } from '@navigation/flows/PostOnboarding/screens/ChatMessages/providers';

const ChatInputBox = forwardRef<ChatInputboxRef, Props>(
  (
    {
      children,
      leftSlot,
      otherRenderedMessageOptions,
      onSend,
      onBlur,
      onChangeText,
      onFocus,
      hideSendButton,
      ...props
    },
    ref
  ) => {
    const [isFocused, setIsFocused] = useState(false);
    const [value, setValue] = useState('');
    const focusHandler = (
      event: NativeSyntheticEvent<TextInputFocusEventData>
    ) => {
      setIsFocused(true);

      if (onFocus) {
        onFocus(event);
      }
    };
    const [replyDetails] = useReply();
    useEffect(() => {
      if (replyDetails.message) {
        textInputRef.current?.focus();
      }
    }, [replyDetails]);
    const blurHandler = (
      event: NativeSyntheticEvent<TextInputFocusEventData>
    ) => {
      // setIsFocused(false);
      setIsTextEmpty(event.nativeEvent.text.length === 0);
      if (onBlur) {
        onBlur(event);
      }
    };

    const [isTextEmpty, setIsTextEmpty] = useState(true);
    const textValueRef = useRef('');
    const textChangeHandler = (text: string) => {
      textValueRef.current = text;
      setIsTextEmpty(text.trim().length === 0);
      if (onChangeText) {
        onChangeText(text);
      }
    };

    const onChange = (
      e: NativeSyntheticEvent<TextInputChangeEventData>
    ): void => {
      textChangeHandler(e.nativeEvent.text);
      setValue(e.nativeEvent.text);
      // Do something with the new value
    };

    const hasHeader = isValidElement(children);
    const isLeftSlotVisible =
      isValidElement(leftSlot) && isTextEmpty && !hasHeader;
    const isBoxLessRounded = hasHeader || !isTextEmpty;
    const boxShadow = isBoxLessRounded
      ? innerShadows['zero']
      : innerShadows['sm'];

    const textInputRef = useRef<TextInput>(null);

    const sendTextMessage = () => {
      if (textInputRef.current && textValueRef.current.trim().length > 0) {
        // textInputRef.current.blur();
        setIsTextEmpty(true);

        textInputRef.current.clear();
        onSend(textValueRef.current.trim());
      }
    };

    const BORDER_COLOR = '#11759d';

    useImperativeHandle(
      ref,
      () => {
        return {
          focus: () => {
            textInputRef.current?.focus();
          },
          setText: (text: string) => {
            setValue(text);
            setIsTextEmpty(text.length === 0);
            textValueRef.current = text.trim();
          },
        };
      },
      []
    );

    return (
      <InnerShadowView
        shadowOffset={boxShadow}
        style={{
          ...styles.box,
          ...(!isLeftSlotVisible ? styles.emptyLeftSlotBox : null),
          ...(isBoxLessRounded ? styles.lessRoundedBox : null),
          ...(hasHeader ? styles.replyBox : null),
          ...{ borderColor: BORDER_COLOR },
        }}
      >
        {children}
        <View
          style={[
            styles.boxContent,
            isFocused ? styles.focusedBoxContent : null,
          ]}
        >
          {/* Icebreaker button */}
          {/* <Show when={isLeftSlotVisible}>{leftSlot!}</Show> */}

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
              placeholderTextColor={colors.typography.tDisabled}
              style={isFocused ? styles.input : styles.inputPlaceholder}
              value={value}
              onChange={onChange}
              onEndEditing={blurHandler}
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
          {hideSendButton ? (
            <View />
          ) : (
            <Show fallback={otherRenderedMessageOptions} when={!isTextEmpty}>
              <Pressable style={styles.sendButton} onPress={sendTextMessage}>
                <FastImage
                  source={require('@images/chat-screen/sendbutton.webp')}
                  style={{
                    width: 24,
                    height: 24,
                  }}
                />
              </Pressable>
            </Show>
          )}
        </View>
      </InnerShadowView>
    );
  }
);

export default ChatInputBox;
