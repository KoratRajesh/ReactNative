import transformRawMessage from './transformRawMessage';

import type {
  ChatRoom,
  ChatRoomBase,
  ChatRoomRaw,
  ChatRoomUser,
  ChatRoomUserRaw,
  CustomerSupportChatRoom,
  ExternalChatroom,
  FriendChatRoom,
  GoldenMatchChatRoom,
  MatchChatRoom,
  MatchReason,
  MatchReasonRaw,
  OutreachChatRoom,
  RewardsChatroom,
} from '@types';

function transformRawChatRoom(
  rawChatRoom: ChatRoomRaw,
  type: 'CUSTOMER_SUPPORT'
): CustomerSupportChatRoom;
function transformRawChatRoom(
  rawChatRoom: ChatRoomRaw,
  type: 'FRIEND'
): FriendChatRoom;
function transformRawChatRoom(
  rawChatRoom: ChatRoomRaw,
  type: 'GOLDEN_MATCH'
): GoldenMatchChatRoom;
function transformRawChatRoom(
  rawChatRoom: ChatRoomRaw,
  type: 'MATCH'
): MatchChatRoom;
function transformRawChatRoom(
  rawChatRoom: ChatRoomRaw,
  type: 'OUTREACH'
): OutreachChatRoom;
function transformRawChatRoom(
  rawChatRoom: ChatRoomRaw,
  type: 'EXTERNAL'
): ExternalChatroom;
function transformRawChatRoom(
  rawChatRoom: ChatRoomRaw,
  type: 'REWARDS'
): RewardsChatroom;
function transformRawChatRoom(
  rawChatRoom: ChatRoomRaw,
  type: ChatRoomBase['type']
): ChatRoom {
  const parsedCommonData = {
    chatRoomId: rawChatRoom.chatroom_id,
    createdOn: rawChatRoom.created_on,
    isEmpty: rawChatRoom.is_empty,
    userIds: rawChatRoom.user_ids,
    userList: transformUserList(rawChatRoom.users),
    archived: rawChatRoom.archived ?? [],
    invisibleToUserIds: rawChatRoom.invisible_to_user_ids ?? [],
    dismissedUserIds: rawChatRoom.dismissed_user_ids ?? [],
    isDeleted: rawChatRoom.is_deleted ?? false,
    isClosed: rawChatRoom.is_closed,
    activatedReadReceipts: rawChatRoom.activated_read_receipts,
    shownReadReceiptPrompt: rawChatRoom.shown_read_receipt_prompt,
    shownReadReceiptSecondNudge: rawChatRoom.shown_read_receipt_second_nudge,
    readReceiptPromptTimestamps: rawChatRoom.read_receipt_prompt_timestamps,
    seenPickupLineNudge: rawChatRoom.seen_pickup_line_nudge ?? [],
    isInputDisabled: rawChatRoom.is_input_disabled ?? false,
    featureFlags: rawChatRoom.feature_flags
      ? {
          viewOncePhrotoEnabled:
            rawChatRoom.feature_flags.view_once_photo_enabled,
          multiplePhotosEnabled:
            rawChatRoom.feature_flags.multiple_photos_enabled,
        }
      : undefined,
  } satisfies Omit<ChatRoomBase, 'type'>;

  const parsedLastMessage = rawChatRoom.last_message_details
    ? transformRawMessage({ rawMessage: rawChatRoom.last_message_details })
    : null;

  switch (type) {
    case 'CUSTOMER_SUPPORT':
      return {
        ...parsedCommonData,
        type,
        queryStatus: rawChatRoom.query_status,
        lastMessageDetails:
          (parsedLastMessage as CustomerSupportChatRoom['lastMessageDetails']) ??
          null,
      } satisfies CustomerSupportChatRoom;
    case 'FRIEND':
      return {
        ...parsedCommonData,
        type,
        lastMessageDetails:
          (parsedLastMessage as FriendChatRoom['lastMessageDetails']) ?? null,
      } satisfies FriendChatRoom;
    case 'MATCH':
      return {
        ...parsedCommonData,
        type,
        humorMatchPercentage: rawChatRoom.humor_match_percentage,
        u1MatchActionType: rawChatRoom.u1_match_action_type,
        expireAfter: rawChatRoom.expire_after,
        activatedRematch: rawChatRoom.activated_rematch,
        matchReasonList: rawChatRoom.match_reasons
          ? transformMatchReason(rawChatRoom.match_reasons)
          : [],
        lastMessageDetails:
          (parsedLastMessage as MatchChatRoom['lastMessageDetails']) ?? null,
      } satisfies MatchChatRoom;
    case 'EXTERNAL':
      return {
        ...parsedCommonData,
        type,
        lastMessageDetails:
          (parsedLastMessage as MatchChatRoom['lastMessageDetails']) ?? null,
      };
    case 'GOLDEN_MATCH':
      return {
        ...parsedCommonData,
        type,
        humorMatchPercentage: rawChatRoom.humor_match_percentage,
        lastMessageDetails:
          (parsedLastMessage as GoldenMatchChatRoom['lastMessageDetails']) ??
          null,
        matchReasonList: rawChatRoom.match_reasons
          ? transformMatchReason(rawChatRoom.match_reasons)
          : undefined,
        notShowGoldenMatch: rawChatRoom.not_show_golden_match,
      } satisfies GoldenMatchChatRoom;
    case 'OUTREACH':
      return {
        ...parsedCommonData,
        type,
        lastMessageDetails:
          (parsedLastMessage as OutreachChatRoom['lastMessageDetails']) ?? null,
      } satisfies OutreachChatRoom;
    case 'REWARDS':
      return {
        ...parsedCommonData,
        type,
        lastMessageDetails:
          (parsedLastMessage as RewardsChatroom['lastMessageDetails']) ?? null,
      } satisfies RewardsChatroom;
  }
}

const transformMatchReason = (rawMatchReason: MatchReasonRaw[]) => {
  const parsedMatchReasonList: MatchReason[] = rawMatchReason.map(
    (rawReason) => {
      return {
        contentUrl: rawReason.content_url,
        description: rawReason.desc,
        postId: rawReason.post_id,
        title: rawReason.title,
      };
    }
  );

  return parsedMatchReasonList;
};

const transformUserList = (rawList: ChatRoomUserRaw[]) => {
  const userList: ChatRoomUser[] = rawList.map((userData) => {
    return {
      firstName: userData.first_name,
      profilePicUrl: userData.profile_pic_data,
      userId: userData.user_id,
      lastReadTime: userData.last_read_time,
      showSuspiciousActivityPrompt: userData.show_suspicious_activity_prompt,
      weMetState: userData.we_met_state,
    };
  });

  return userList;
};

export default transformRawChatRoom;
