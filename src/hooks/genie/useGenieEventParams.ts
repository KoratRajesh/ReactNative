import { RefObject, useCallback, useMemo } from 'react';
import { AnalyticsManager, EventEnum } from '@managers';
import { useChatMessagesQuery } from '@hooks/chatData';
import useGetGenieLanguage from './useGetGenieLanguage';

type ChatroomState = 'empty' | 'u1 message' | 'u2 message' | 'both';

type GenieEventProperties = {
  chatRoomId?: string;
  flow?: string;
  category?: string;
  source?: string;
  suggestionId?: string;
  requestId?: string;
  responseGroupId?: string;
  groupClass?: string;
  retries?: number;
  caption?: string;
  first_time_user?: string;
  [key: string]: unknown;
};

type UseGenieEventParamsOptions = {
  chatRoomId?: string;
  selfId?: number;
  otherUserId?: number;
  source?: string;
  interactionFlow?: RefObject<string>;
  viewType?: RefObject<'grid' | 'chip' | 'none'>;
};
export default function useGenieEventParams({
  chatRoomId,
  selfId,
  otherUserId,
  source,
  interactionFlow,
  viewType,
}: UseGenieEventParamsOptions = {}) {
  const { data: genieLanguageData } = useGetGenieLanguage();
  const languages = useMemo(
    () => genieLanguageData?.languages ?? [],
    [genieLanguageData]
  );

  const { data: chatMessagesData } = useChatMessagesQuery({
    chatRoomId: chatRoomId ?? '',
    enabled: !!chatRoomId,
  });

  const chatroomState = useMemo<ChatroomState | undefined>(() => {
    if (!chatRoomId || !selfId || !otherUserId) return undefined;

    const messages = chatMessagesData?.pages?.flat() ?? [];
    let hasSelf = false;
    let hasOther = false;

    for (const msg of messages) {
      const senderId = (msg.jsonMessage as { senderId?: number })?.senderId;
      if (senderId === selfId) hasSelf = true;
      if (senderId === otherUserId) hasOther = true;
      if (hasSelf && hasOther) break;
    }

    if (hasSelf && hasOther) return 'both';
    if (hasSelf) return 'u1 message';
    if (hasOther) return 'u2 message';
    return 'empty';
  }, [chatRoomId, selfId, otherUserId, chatMessagesData]);

  const getCommonProperties = useCallback(() => {
    console.log('>>getCommonProperties', {
      language_preference: languages.join(',') || 'unknown',
      source: source || 'unknown',
      chatroom_id: chatRoomId || 'unknown',
      other_user_id: otherUserId ?? 'unknown',
      flow: interactionFlow?.current || 'unknown',
      view_type: viewType?.current || 'unknown',
      ...(chatroomState ? { chatroom_state: chatroomState } : {}),
    });
    return {
      language_preference: languages.join(',') || 'unknown',
      source: source || 'unknown',
      chatroom_id: chatRoomId || 'unknown',
      other_user_id: otherUserId ?? 'unknown',
      flow: interactionFlow?.current || 'unknown',
      view_type: viewType?.current || 'unknown',
      ...(chatroomState ? { chatroom_state: chatroomState } : {}),
    };
  }, [
    languages,
    source,
    chatRoomId,
    otherUserId,
    interactionFlow,
    viewType,
    chatroomState,
  ]);

  const logGenieEvent = useCallback(
    (
      eventName: string,
      properties?: GenieEventProperties,
      eventType: EventEnum = EventEnum.DATING_COACH_V2
    ) => {
      AnalyticsManager.logEvent({
        eventType,
        eventName,
        properties: {
          ...getCommonProperties(),
          ...properties,
        },
      });
    },
    [getCommonProperties]
  );

  return { logGenieEvent, getCommonProperties };
}
