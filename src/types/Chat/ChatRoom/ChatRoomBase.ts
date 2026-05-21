import type { CamelCasedPropertiesDeep } from 'type-fest';
import type { ChatRoomRaw } from './ChatRoomRaw';
import type { ChatRoomUser } from '../User';

type CommonChatRoomAttributesRaw = Pick<
  ChatRoomRaw,
  'created_on' | 'is_empty' | 'user_ids'
>;

type CommonChatRoomAttributes =
  CamelCasedPropertiesDeep<CommonChatRoomAttributesRaw>;

interface ChatRoomBase extends CommonChatRoomAttributes {
  chatRoomId: string;
  type:
    | 'CUSTOMER_SUPPORT'
    | 'GOLDEN_MATCH'
    | 'MATCH'
    | 'FRIEND'
    | 'OUTREACH'
    | 'EXTERNAL'
    | 'REWARDS';

  /**
   * TODO: Remove this field since data will be accessed separately from `user-profiles`
   * collection or the API.
   */
  userList: ChatRoomUser[];
  archived?: number[];
  isDeleted?: boolean;
  invisibleToUserIds?: number[];
  dismissedUserIds?: number[];
  isClosed: boolean;
  activatedReadReceipts?: Map<string, boolean>;
  shownReadReceiptPrompt?: number[];
  shownReadReceiptSecondNudge?: number[];
  readReceiptPromptTimestamps?: Record<string, number>;
  seenPickupLineNudge?: number[];
  isInputDisabled?: boolean;
  featureFlags?: {
    viewOncePhrotoEnabled?: boolean;
    multiplePhotosEnabled?: boolean;
  };
}

export type { ChatRoomBase };
