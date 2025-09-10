// videoCache.js
import { BotType, GenieMessageModelRaw } from '@api/v1/chat/send/types';
import * as FileSystem from 'expo-file-system';
import * as Crypto from 'expo-crypto';
import { AnalyticsManager, EventEnum } from '@managers';
import { CURRENT_ROUTE_NAME } from '@navigation/DeepLinking';

// Helper function to generate a safe file name from a URL
const getFileNameFromUrl = (url) => {
  const urlParts = url.split('/');
  return urlParts[urlParts.length - 1] || 'video.mp4';
};
//maybe we can use this to cache the video instead of react-native-video-cache
export const convertToProxy = async (url: string) => {
  try {
    const fileName = getFileNameFromUrl(url);
    const localPath = `${FileSystem.cacheDirectory}${fileName}`;
    const fileInfo = await FileSystem.getInfoAsync(localPath);

    if (!fileInfo.exists) {
      console.log(`Downloading video: ${url}`);
      await FileSystem.downloadAsync(url, localPath);
    } else {
      console.log(`Using cached video: ${localPath}`);
    }

    return localPath;
  } catch (error) {
    console.error('Error caching video:', error);
    return url; // Fallback to original URL if caching fails
  }
};

export const getMessageModel = (
  message: string,
  type: BotType,
  sender: number,
  parentMessageId: string,
  matchChatRoomId: string,
  createdChatRoomId: string,
  conversationId: string,
  otherUserId: number,
  retryCount?: number,
  sectionType?: string
) => {
  const messageWithModel: GenieMessageModelRaw = {
    message_id: Crypto.randomUUID(),
    message_type: type,
    created_at: Date.now(),
    updated_at: Date.now(),
    content: {
      header: '',
      messages: [{ text: message, sub_header: '' }],
      section_type: sectionType,
    },
    sender: sender,
    parent_message_id: parentMessageId,
    match_chatroom_id: matchChatRoomId,
    chatroom_id: createdChatRoomId,
    conversation_id: conversationId,
    other_user_id: otherUserId,
    retry_count: retryCount || 0,
  };
  return messageWithModel;
};

export const cleanText = (input: string) => {
  return input.replace(/[^\p{L}\p{N}\p{Z}]/gu, '');
};
export default convertToProxy;

export const sendEventTomixPannel = (durationInms: number) => {
  console.log(durationInms, CURRENT_ROUTE_NAME);
  AnalyticsManager.logEvent({
    eventType: EventEnum.Performance,
    eventName: 'Slow Frame',
    properties: {
      durationInms: durationInms,
      page: CURRENT_ROUTE_NAME,
    },
  });
};
