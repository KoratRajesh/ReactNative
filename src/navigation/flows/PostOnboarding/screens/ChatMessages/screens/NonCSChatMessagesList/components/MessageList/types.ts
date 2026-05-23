import type {
  ChatRoom,
  DateStampMessage,
  MatchActionType,
  Message,
} from '@types';

import { BlockUserMeta } from '@api/v1/users/block/types';
import { ReportFnProps } from '@navigation/flows/Common/BottomSheet/ReportProfileSheets';
import { AIHelperCallbackEnum } from '../../../SelectedChatMessage/components/ReportMenuOption/types';
import { ReadReceiptOption } from '../Message/types';

export interface Props {
  chatRoomId: ChatRoom['chatRoomId'];
  lastMessage?: Exclude<Message, DateStampMessage> | null;
  otherUserName?: string;
  selfId: number;
  avatarUrl: string;
  lastReadTime: number;
  isReadReceiptEnabled: boolean;
  scrollToIndexOrOffset: ({
    index,
    offset,
  }: {
    index?: number;
    offset?: number;
  }) => void;
  onReportProfile?: (data: ReportFnProps, meta?: BlockUserMeta) => void;
  onPressUnmatch?: () => void;
  openPickupLineSheet: () => void;
  usermatchType?: MatchActionType;
  rematchInfo?: string;
  showAiPickupline?: boolean;
  _aiHelperCallback?: (type: AIHelperCallbackEnum, messageId: string) => void;
  readReceiptOption?: ReadReceiptOption;
  showReceiptNudgeOnLastMsg?: boolean;
  showTimerHeader?: boolean;
  hoursLeft?: number;
  isEmptyChat?: boolean;
  otherUserId?: number;
}
