import { useRef, useState } from 'react';
import { Platform, Pressable, TextInput, View } from 'react-native';

import {
  IconButton,
  InnerShadowView,
  SendIcon,
  Show,
  ThunderBoltIcon,
} from '@components';

import { useSendMessageMutation } from '@hooks';

import { createTextMessage } from '@utils';

import styles from './styles';
import { colors, dimensions, innerShadows } from '@foundation';

import type { Props } from './types';

const TextInputBox = ({
  chatRoomId,
  selfUserId,
  onFocus,
  onSendSuccess,
}: Props) => {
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
