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
import { colors, dimensions, innerShadows } from '@foundation';
import {
  forwardRef,
  isValidElement,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';

import FastImage from '@d11/react-native-fast-image';
import styles from './styles';
import { useReply } from '@navigation/flows/PostOnboarding/screens/ChatMessages/providers';

const ChatInputBox = forwardRef<ChatInputboxRef, Props>(
  (
    {
      children,
      otherRenderedMessageOptions,
      onSend,
      onBlur,
      onChangeText,
      onFocus,
      hideSendButton,
      boxContentStyle,
      hideBorder,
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

    // Cleanup debounce timer on unmount
    useEffect(() => {
      return () => {
        if (debounceTimerRef.current) {
          clearTimeout(debounceTimerRef.current);
        }
      };
    }, []);
    const blurHandler = (
      event: NativeSyntheticEvent<TextInputFocusEventData>
    ) => {
      // setIsFocused(false);
      setIsTextEmpty(event.nativeEvent?.text?.length === 0);
      if (onBlur) {
        onBlur(event);
      }
    };

    const [isTextEmpty, setIsTextEmpty] = useState(true);
    const textValueRef = useRef('');
    const textChangeHandler = (text: string) => {
      textValueRef.current = text;
      console.log('text', text);
      setIsTextEmpty(text?.trim()?.length === 0);
      console.log('onChangeText', onChangeText);
      if (onChangeText) {
        onChangeText(text);
      }
    };

    const onChange = (
      e: NativeSyntheticEvent<TextInputChangeEventData>
    ): void => {
      textChangeHandler(e.nativeEvent.text);
      setValue(e.nativeEvent.text);
    };

    const hasHeader = isValidElement(children);

    // const isBoxLessRounded = hasHeader || !isTextEmpty;
    // const boxShadow = isBoxLessRounded
    //   ? innerShadows['zero']
    //   : innerShadows['sm'];
    const isBoxLessRounded = hasHeader;
    const boxShadow = innerShadows.zero;

    const textInputRef = useRef<TextInput>(null);
    const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const sendTextMessage = useCallback(() => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }

      debounceTimerRef.current = setTimeout(() => {
        if (textInputRef.current && textValueRef?.current?.trim()?.length > 0) {
          textInputRef.current.clear();
          setIsTextEmpty(true);
          setValue('');
          onSend(textValueRef.current.trim());
        }
      }, 300);
    }, [onSend]);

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
            setIsTextEmpty(text?.length === 0);
            textValueRef.current = text?.trim();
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
          ...(isBoxLessRounded ? styles.lessRoundedBox : null),
          ...(hasHeader ? styles.replyBox : null),
          ...{ borderColor: BORDER_COLOR },
          ...(hideBorder ? { borderWidth: 0 } : null),
          ...(replyDetails?.message
            ? { borderRadius: dimensions[4], paddingLeft: 0, paddingRight: 0 }
            : {}),
        }}
      >
        {children}
        <View
          style={[
            styles.boxContent,
            isFocused ? styles.focusedBoxContent : null,
            boxContentStyle,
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
              allowFontScaling={false}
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
            otherRenderedMessageOptions || <View />
          ) : (
            <Show fallback={otherRenderedMessageOptions} when={!isTextEmpty}>
              <Pressable
                hitSlop={{ top: 16, bottom: 16, left: 10, right: 10 }}
                style={styles.sendButton}
                onPress={sendTextMessage}
              >
                <FastImage
                  source={require('@images/chat-screen/sendbutton.webp')}
                  style={{
                    width: 24,
                    height: 24,
                    marginRight: replyDetails?.message ? 12 : 0,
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
