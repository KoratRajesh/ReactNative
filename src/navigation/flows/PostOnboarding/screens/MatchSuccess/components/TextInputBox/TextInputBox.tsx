import { useEffect, useReducer, useRef, useState } from 'react';
import { Platform, Pressable, TextInput, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

import {
  IconButton,
  InnerShadowView,
  SendIcon,
  Show,
  ThunderBoltIcon,
  Tooltip,
} from '@components';

import { useToast } from '@providers';
import { useSendMessageMutation, useUserDetailsQuery } from '@hooks';

import { createTextMessage } from '@utils';

import styles from './styles';
import { colors, dimensions, innerShadows } from '@foundation';

import type { BaseTextInputBoxProps, Props } from './types';

const TextInputBox = ({ chatRoomId, matchName, onSendSuccess }: Props) => {
  const [isTooltipVisible, setIsTooltipVisible] = useState(false);
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setIsTooltipVisible(true);
    }, 2000);

    return () => clearTimeout(timeoutId);
  }, []);

  const [isInputFocusedOnce, turnOnFocusState] = useReducer(() => true, false);

  const { data: selfUserId } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });

  const showToast = useToast();
  const messageSentHandler = () => {
    onSendSuccess();
    showToast({
      label: `Message sent to ${matchName}`,
      type: 'message',
    });
  };

  return (
    <View style={styles.inputWrapper}>
      <Show when={!isInputFocusedOnce && isTooltipVisible}>
        <Animated.View
          entering={FadeIn.duration(200)}
          exiting={FadeOut.duration(150)}
        >
          <Tooltip colorScheme="yellow" label="Not sure what to say first?" />
        </Animated.View>
      </Show>
      <BaseTextInputBox
        chatRoomId={chatRoomId}
        selfUserId={selfUserId ?? -1}
        onFocus={turnOnFocusState}
        onSendSuccess={messageSentHandler}
      />
    </View>
  );
};

const BaseTextInputBox = ({
  chatRoomId,
  selfUserId,
  onFocus,
  onSendSuccess,
}: BaseTextInputBoxProps) => {
  const [isFocused, setIsFocused] = useState(false);
  const focusHandler = () => {
    setIsFocused(true);
    if (onFocus) {
      onFocus();
    }
  };
  const blurHandler = () => setIsFocused(false);

  const [isTextEmpty, setIsTextEmpty] = useState(true);
  const textValueRef = useRef('');
  const textChangeHandler = (text: string) => {
    textValueRef.current = text;
    setIsTextEmpty(text.length === 0);
  };

  const isIceBreakerButtonVisible = isTextEmpty;
  const isBoxLessRounded = !isTextEmpty;
  const boxShadow = isBoxLessRounded
    ? innerShadows['zero']
    : innerShadows['sm'];

  const textInputRef = useRef<TextInput>(null);
  const { mutate } = useSendMessageMutation({ onSuccess: onSendSuccess });
  const sendTextMessage = () => {
    if (textInputRef.current && textValueRef.current.length > 0) {
      textInputRef.current.blur();
      textInputRef.current.clear();

      const message = createTextMessage({
        content: textValueRef.current,
        senderId: selfUserId,
        type: 'text',
      });

      mutate({ message, chatRoomId });
    }
  };

  return (
    <InnerShadowView
      shadowOffset={boxShadow}
      style={{
        ...styles.box,
        ...(isBoxLessRounded ? styles.lessRoundedBox : null),
      }}
    >
      <View
        style={[styles.boxContent, isFocused ? styles.focusedBoxContent : null]}
      >
        {/* Icebreaker button */}
        <Show when={isIceBreakerButtonVisible}>
          <IconButton
            colorScheme="yellow"
            icon={<ThunderBoltIcon size={dimensions[4]} />}
            size="md"
          />
        </Show>

        {/* Text input */}
        <View style={[styles.inputWrapper, styles.nonReplyInputWrapper]}>
          <TextInput
            ref={textInputRef}
            multiline
            placeholder="Type a message..."
            placeholderTextColor={colors.dGray}
            style={isFocused ? styles.input : styles.inputPlaceholder}
            textAlignVertical="center"
            verticalAlign="middle"
            onBlur={blurHandler}
            onChangeText={textChangeHandler}
            onFocus={focusHandler}
            /**
             * On Android 13, ANRs can happen with suggestions (in case of Samsung
             * devices and grammarly keyboard).
             *
             * Context:
             * https://github.com/facebook/react-native/issues/35936
             *
             * To avoid those scenarios, we do not show any suggestions till the issue is
             * resolved.
             */
            {...Platform.select({
              android: {
                autoCorrect: false,
                keyboardType: 'visible-password',
              },
            })}
          />
        </View>

        {/* "Send message" button */}
        <Show when={!isTextEmpty}>
          <Pressable style={styles.sendButton} onPress={sendTextMessage}>
            <SendIcon color={colors.vampireBlack} size={dimensions[6]} />
          </Pressable>
        </Show>
      </View>
    </InnerShadowView>
  );
};

export default TextInputBox;
