import { AnalyticsManager, EventEnum } from '@managers';
import {
  BackWithShaftIcon,
  ScreenFrame,
  StyledText,
  TopNavIconButton,
} from '@components';
import {
  SHAREABLE_PLATFORM_LIST,
  useSendMessageMutation,
  useShareMemeMutation,
  useShareMemeToCommunityMutation,
  useUserDetailsQuery,
} from '@hooks';
import { colors, dimensions, gradients } from '@foundation';
import { Platform, View, ViewStyle } from 'react-native';
import { createTextMessage } from '@utils';
import { useRef, useState } from 'react';

import { ChatInputBox } from '@navigation/flows/PostOnboarding/components';
import { ChatInputboxRef } from '@navigation/flows/PostOnboarding/components/chat/ChatInputBox/types';
import FastImage from '@d11/react-native-fast-image';
import { KeyboardAdjustableFrame } from '@navigation/flows/PostOnboarding/screens/ChatMessages/components';
import type { Props } from './types';
import { ReplyProvider } from '../ChatMessages/providers';
import Toast from 'react-native-toast-message';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const MemeShareCaptionScreen = ({ navigation, route }: Props) => {
  const { top, bottom } = useSafeAreaInsets();
  const { meme, recipients, onSubmit } = route.params;

  const [caption, setCaption] = useState('');
  const textInputRef = useRef<ChatInputboxRef>(null);

  const { data: userId } = useUserDetailsQuery({
    select: (data) => data.userId,
  });

  const { mutate: shareMeme } = useShareMemeMutation();
  const { mutate: shareMemeToCommunity } = useShareMemeToCommunityMutation();
  const { mutate: sendChatMessage } = useSendMessageMutation();

  const wrapperStyles: ViewStyle = {
    paddingTop: Math.max(48, top),
  };

  const handleSend = async () => {
    const cleanedCaption = caption.trim();

    // 1. Share the meme using standard mutations
    // Share with contacts (external)
    const textPlatformData = SHAREABLE_PLATFORM_LIST.find(
      (platform) => platform.name === 'Text'
    );

    const contactListParam: Parameters<typeof shareMeme>[0]['contactList'] = [];
    const contactsWithoutNameParam: Parameters<
      typeof shareMeme
    >[0]['contactsWithoutName'] = [];

    recipients.forEach((recipient) => {
      if (recipient.type === 'contact') {
        if (recipient.name) {
          contactListParam.push({
            contactName: recipient.name,
            contactNo: recipient.phoneNo ?? '',
          });
        } else {
          contactsWithoutNameParam.push(recipient.phoneNo ?? '');
        }
      }
    });

    if (contactListParam.length > 0 || contactsWithoutNameParam.length > 0) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.ShareBottomSheet,
        eventName: 'Share with Contacts',
        properties: {
          postId: meme.id,
          screen: meme.screen || '',
          shareUrl: meme.shareUrl,
          contactList: [...contactListParam, ...contactsWithoutNameParam],
        },
      });

      shareMeme({
        contentType: meme.type,
        contentUrl: meme.shareUrl,
        memeId: meme.id,
        platformId: textPlatformData?.id ?? 1,
        platformName: textPlatformData?.name ?? 'Text',
        type: 'external',
        contactList: contactListParam,
        contactsWithoutName: contactsWithoutNameParam,
        flow: meme.flow,
        caption: cleanedCaption,
      });
    }

    // Share internally in direct chats
    const chatRoomIds = recipients
      .filter((r) => r.type === 'chatRoom')
      .map((r) => r.id);

    if (chatRoomIds.length > 0) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.ShareBottomSheet,
        eventName: 'Internal Share',
        properties: {
          postId: meme.id,
          screen: meme.screen || '',
          shareUrl: meme.shareUrl,
          chatroomList: chatRoomIds,
        },
      });

      shareMeme({
        contentType: meme.type,
        contentUrl: meme.shareUrl,
        memeId: meme.id,
        type: 'internal',
        chatroomList: chatRoomIds,
        flow: meme.flow,
        caption: cleanedCaption,
      });
    }

    // Share in communities
    const communitiesParam = recipients
      .filter((r) => r.type === 'community')
      .map((r) => ({
        community_identifier: r.chatroomIdentifier ?? '',
        chatroom_id: r.id,
      }));

    if (communitiesParam.length > 0) {
      shareMemeToCommunity({
        communities: communitiesParam,
        postId: meme.id,
      });
    }

    // 2. Send caption text message to all selected rooms
    if (cleanedCaption.length > 0 && userId) {
      // Direct Chats
      chatRoomIds.forEach((chatRoomId) => {
        const textMessage = createTextMessage({
          content: cleanedCaption,
          senderId: userId,
          type: 'text',
        });
        sendChatMessage({ chatRoomId, message: textMessage });
      });

      // Communities
      communitiesParam.forEach((c) => {
        const textMessage = createTextMessage({
          content: cleanedCaption,
          senderId: userId,
          type: 'text',
        });
        sendChatMessage({ chatRoomId: c.chatroom_id, message: textMessage });
      });
    }

    Toast.show({
      type: 'successToast',
      text1: 'Woohoo!',
      text2: 'Meme shared successfully',
    });

    onSubmit();
    navigation.goBack();
  };

  const selectedNames = recipients.map((r) => r.name).filter(Boolean);
  const selectedNamesString = selectedNames.join(', ');

  return (
    <ReplyProvider>
      <ScreenFrame colors={gradients.primaryBlack}>
        <KeyboardAdjustableFrame keyboardGap={8}>
          <View style={[styles.wrapper, wrapperStyles]}>
            <View style={styles.header}>
              <TopNavIconButton
                icon={
                  <View style={styles.backButton}>
                    <BackWithShaftIcon
                      color={colors.background.white}
                      size={dimensions[4]}
                    />
                  </View>
                }
                onPress={() => navigation.goBack()}
              />
            </View>
            <FastImage
              resizeMode="contain"
              source={{ uri: meme.shareThumbnailUrl || meme.shareUrl }}
              style={styles.mainImage}
            />
            <View
              style={[
                styles.chatInputWrapper,
                { paddingBottom: bottom + (Platform.OS === 'ios' ? 0 : 4) },
              ]}
            >
              <View style={styles.inputRow}>
                <ChatInputBox
                  ref={textInputRef}
                  hideBorder
                  hideSendButton
                  placeholder="Add a caption..."
                  value={caption}
                  onSend={() => {}}
                  onChangeText={(newText) => {
                    const cleanedText = newText.replace(/^\s+/, '');
                    setCaption(cleanedText);
                  }}
                />
                <TopNavIconButton
                  showShadow
                  withBackground
                  colorScheme="blue"
                  size="xl"
                  icon={
                    <FastImage
                      resizeMode="contain"
                      source={require('@images/chat-screen/send-white.webp')}
                      style={styles.sendIcon}
                    />
                  }
                  onPress={handleSend}
                />
              </View>
              {selectedNamesString.length > 0 && (
                <StyledText style={styles.selectedNames} variant="c1-m">
                  {selectedNamesString}
                </StyledText>
              )}
            </View>
          </View>
        </KeyboardAdjustableFrame>
      </ScreenFrame>
    </ReplyProvider>
  );
};

export default MemeShareCaptionScreen;
