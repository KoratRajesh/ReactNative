import { useRef, useState } from 'react';
import { Image, Pressable, TextInput, View } from 'react-native';

import {
  IconButton,
  InnerShadowView,
  SendIcon,
  Show,
  ThunderBoltIcon,
} from '@components';

import { useChatMessageMutation } from '@hooks';

import { createTextMessage } from '../../utils';

import styles from './styles';
import { colors, dimensions, innerShadows } from '@foundation';

import { Props } from './types';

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

  const { mutate } = useChatMessageMutation();

  const textInputRef = useRef<TextInput>(null);
  const sendTextMessage = () => {
    if (textInputRef.current && textValueRef.current.length > 0) {
      textInputRef.current.blur();
      textInputRef.current.clear();

      mutate({
        chatRoomId,
        message: createTextMessage({
          content: textValueRef.current,
          senderId: selfUserId,
          type: 'text',
        }),
      });
    }
  };

  return (
    <View style={styles.wrapper}>
      <InnerShadowView
        shadowOffset={innerShadows['sm']}
        style={{
          ...styles.box,
          ...(isTextEmpty ? null : styles.nonEmptyBox),
          ...(isFocused ? styles.focusedBox : null),
        }}
      >
        <View style={styles.boxContent}>
          {/* Icebreaker button */}
          <Show when={!isFocused}>
            <IconButton
              colorScheme="yellow"
              icon={<ThunderBoltIcon size={dimensions[4]} />}
              size="md"
            />
          </Show>

          {/* Text input */}
          <TextInput
            ref={textInputRef}
            multiline
            placeholder="Type a message..."
            placeholderTextColor={colors.dGray}
            style={isFocused ? styles.input : styles.inputPlaceholder}
            onBlur={blurHandler}
            onChangeText={textChangeHandler}
            onFocus={focusHandler}
          />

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
