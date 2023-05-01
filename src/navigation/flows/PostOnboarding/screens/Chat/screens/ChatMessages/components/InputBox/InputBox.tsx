import { isValidElement, useEffect, useRef, useState } from 'react';
import { Image, Platform, Pressable, TextInput, View } from 'react-native';
import {
  GiphyDialog,
  GiphyDialogEvent,
  GiphyDialogMediaSelectEventHandler,
} from '@giphy/react-native-sdk';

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

import { createMediaMessage } from '../../utils';
import { createTextMessage, getImageFromGallery, Logger } from '@utils';

import styles from './styles';
import { colors, dimensions, innerShadows } from '@foundation';

import type {
  GifSendButtonProps,
  ImageSendButtonProps,
  Props,
  TextInputBoxProps,
} from './types';
import type { MediaMessage, TextMessage, UserSentMessage } from '@types';

const InputBox = ({ chatRoomId, selfUserId }: Props) => {
  const [replyDetails, dispatchReply] = useReply();
  const hasReply = Object.keys(replyDetails).length > 0;
  const clearReply = () => dispatchReply({ type: 'clear' });

  const { mutate } = useSendMessageMutation({ onMutate: clearReply });
  const sendMessage = (messageText: string) => {
    const message = hasReply
      ? createTextMessage({
          content: messageText,
          senderId: selfUserId,
          type: 'textReply',
          reply: replyDetails.message as TextMessage | MediaMessage,
        })
      : createTextMessage({
          content: messageText,
          senderId: selfUserId,
          type: 'text',
        });

    mutate({ chatRoomId, message });
  };

  const sendImage = (localImagePath: string) => {
    const message = replyDetails.message
      ? createMediaMessage({
          content: [{ url: localImagePath, type: 'image' }],
          senderId: selfUserId,
          type: 'mediaReply',
          reply: replyDetails.message as TextMessage | MediaMessage,
        })
      : createMediaMessage({
          content: [{ url: localImagePath, type: 'image' }],
          senderId: selfUserId,
          type: 'media',
        });

    mutate({ chatRoomId, message });
  };

  const renderedReplyTag = hasReply ? (
    <View style={styles.replyAndDividerWrapper}>
      <InputBoxReplyTag
        reply={replyDetails?.message as UserSentMessage}
        senderName={replyDetails?.senderName as string}
        onClear={clearReply}
      />
      <View style={styles.divider} />
    </View>
  ) : null;

  return (
    <TextInputBox
      otherRenderedMessageOptions={
        <View style={styles.imageIconWrapper}>
          <ImageSendButton onSend={sendImage} />
          <GifSendButton
            chatRoomId={chatRoomId}
            reply={replyDetails.message}
            selfUserId={selfUserId}
            onSend={mutate}
          />
        </View>
      }
      onSend={sendMessage}
    >
      {renderedReplyTag}
    </TextInputBox>
  );
};

const TextInputBox = ({
  children,
  otherRenderedMessageOptions,
  onSend,
}: TextInputBoxProps) => {
  const [isFocused, setIsFocused] = useState(false);
  const focusHandler = () => setIsFocused(true);
  const blurHandler = () => setIsFocused(false);

  const [isTextEmpty, setIsTextEmpty] = useState(true);
  const textValueRef = useRef('');
  const textChangeHandler = (text: string) => {
    textValueRef.current = text;
    setIsTextEmpty(text.length === 0);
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
    <View style={styles.wrapper}>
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
    </View>
  );
};

const ImageSendButton = ({ onSend }: ImageSendButtonProps) => {
  const sendImageFromGallery = async () => {
    try {
      const image = await getImageFromGallery({
        pickerOptions: { includeBase64: true },
        cropperOptions: { includeBase64: true },
      });

      const localPath = image.path;
      onSend(localPath);
    } catch (error) {
      Logger.error({
        error: new Error('Failed to pick image from gallery', { cause: error }),
      });
    }
  };

  return (
    <Pressable onPress={sendImageFromGallery}>
      <Image
        source={require('@images/common/image-icon.webp')}
        style={styles.imageIcon}
      />
    </Pressable>
  );
};

const GifSendButton = ({
  chatRoomId,
  reply,
  selfUserId,
  onSend,
}: GifSendButtonProps) => {
  // Handling GIFs selection in GiphyDialog
  useEffect(() => {
    const gifSelectHandler: GiphyDialogMediaSelectEventHandler = ({
      media,
    }) => {
      GiphyDialog.hide();

      const components = media.data.url.split('-');
      const mediaId = components[components.length - 1];
      const message = reply
        ? createMediaMessage({
            content: [{ url: media.data.url, type: 'gif', mediaId: mediaId }],
            senderId: selfUserId,
            type: 'mediaReply',
            reply: reply as TextMessage | MediaMessage,
          })
        : createMediaMessage({
            content: [{ url: media.data.url, type: 'gif', mediaId: mediaId }],
            senderId: selfUserId,
            type: 'media',
          });

      onSend({ message, chatRoomId });
    };

    const listener = GiphyDialog.addListener(
      GiphyDialogEvent.MediaSelected,
      gifSelectHandler
    );

    return listener.remove;
  }, [chatRoomId, reply, selfUserId, onSend]);

  return (
    <Pressable onPress={GiphyDialog.show}>
      <Image
        source={require('@images/chat-screen/gif-icon.webp')}
        style={styles.imageIcon}
      />
    </Pressable>
  );
};

export default InputBox;
