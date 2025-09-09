import type { ChatRoom, DateStampMessage, Message } from '@types';

import { BlockUserMeta } from '@api/v1/users/block/types';
import { ReportFnProps } from '@navigation/flows/Common/BottomSheet/ReportProfileSheets';
import { AIHelperCallbackEnum } from '@navigation/flows/PostOnboarding/screens/ChatMessages/screens/SelectedChatMessage/components/ReportMenuOption/types';

export interface Props {
  chatRoomId: ChatRoom['chatRoomId'];
  lastMessage?: Exclude<Message, DateStampMessage> | null;
  otherUserName?: string;
  selfId: number;
  avatarUrl: string;
  lastReadTime: number;
  botType: string;
  onPressGift: () => void;
  onReportProfile?: (data: ReportFnProps, meta?: BlockUserMeta) => void;
  conversationId: string;
  scrollToIndexOrOffset: ({
    index,
    offset,
  }: {
    index?: number;
    offset?: number;
  }) => void;
  showPaywall: boolean;
  paywallSkuIds: string[];
  onPurchaseStart: () => void;
  onPurchaseSuccess: (groupType: string) => void;
  onPurchaseFailure: (
    error: string,
    pending: boolean,
    errorCode: string
  ) => void;
  onScrollStart: () => void;
  onReachTop: () => void;
  _aiHelperCallback?: (type: AIHelperCallbackEnum, messageId: string) => void;
}
