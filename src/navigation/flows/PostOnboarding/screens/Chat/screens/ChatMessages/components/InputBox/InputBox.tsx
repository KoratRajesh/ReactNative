import { useRef, useState } from 'react';
import { Image, Platform, Pressable, TextInput, View } from 'react-native';

import {
  IconButton,
  InnerShadowView,
  SendIcon,
  Show,
  ThunderBoltIcon,
} from '@components';
import InputBoxReplyTag from '../InputBoxReplyTag';

import { useSendMessageMutation } from '@hooks';
import { useReply } from '../../../../providers';

import { createTextMessage } from '../../utils';

import styles from './styles';
import { colors, dimensions, innerShadows } from '@foundation';

import type { Props } from './types';
import type { MediaMessage, TextMessage, UserSentMessage } from '@types';

const InputBox = ({ chatRoomId, selfUserId }: Props) => {
  const [isFocused, setIsFocused] = useState(false);
  const focusHandler = () => setIsFocused(true);
  const blurHandler = () => setIsFocused(false);

  const [isTextEmpty, setIsTextEmpty] = useState(true);
  const textValueRef = useRef('');
  const textChangeHandler = (text: string) => {
    textValueRef.current = text;
    setIsTextEmpty(text.length === 0);
  };

  const [replyDetails, dispatchReply] = useReply();
  const hasReply = Object.keys(replyDetails).length > 0;
  const clearReply = () => dispatchReply({ type: 'clear' });

  const isIceBreakerButtonVisible = isTextEmpty && !hasReply;
  const isBoxLessRounded = hasReply || !isTextEmpty;
  const boxShadow = isBoxLessRounded
    ? innerShadows['zero']
    : innerShadows['sm'];

  const textInputRef = useRef<TextInput>(null);
  const { mutate } = useSendMessageMutation({ onMutate: clearReply });
  const sendTextMessage = () => {
    if (textInputRef.current && textValueRef.current.length > 0) {
      textInputRef.current.blur();
      textInputRef.current.clear();

      const message = hasReply
        ? createTextMessage({
            content: textValueRef.current,
            senderId: selfUserId,
            type: 'textReply',
            reply: replyDetails.message as TextMessage | MediaMessage,
          })
        : createTextMessage({
            content: textValueRef.current,
            senderId: selfUserId,
            type: 'text',
          });

      mutate({ message, chatRoomId });
    }
  };

  return (
    <View style={styles.wrapper}>
      <InnerShadowView
        shadowOffset={boxShadow}
        style={{
          ...styles.box,
          ...(isBoxLessRounded ? styles.lessRoundedBox : null),
          ...(hasReply ? styles.replyBox : null),
        }}
      >
        <Show when={hasReply}>
          <View style={styles.replyAndDividerWrapper}>
            <InputBoxReplyTag
              reply={replyDetails?.message as UserSentMessage}
              senderName={replyDetails?.senderName as string}
              onClear={clearReply}
            />
            <View style={styles.divider} />
          </View>
        </Show>

        <View
          style={[
            styles.boxContent,
            isFocused ? styles.focusedBoxContent : null,
          ]}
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
          <View
            style={[
              styles.inputWrapper,
              hasReply ? null : styles.nonReplyInputWrapper,
            ]}
          >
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

          {/* Right side icons */}
          <Show
            when={isTextEmpty}
            fallback={
              <Pressable style={styles.sendButton} onPress={sendTextMessage}>
                <SendIcon color={colors.vampireBlack} size={dimensions[6]} />
              </Pressable>
            }
          >
            <View style={styles.imageIconWrapper}>
              {/**
               * TODO: Extract each image button into separate components to scoop out
               * implementation.
               */}
              <Image
                source={require('@images/common/image-icon.webp')}
                style={styles.imageIcon}
              />
              <Image
                source={require('@images/chat-screen/gif-icon.webp')}
                style={styles.imageIcon}
              />
            </View>
          </Show>
        </View>
      </InnerShadowView>
    </View>
  );
};

export default InputBox;
