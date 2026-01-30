import {
  ChatRoomUser,
  DBMessage,
  DateStampMessage,
  OtherProfile,
} from '@types';

import { AIHelperCallbackEnum } from '../../../SelectedChatMessage/components/ReportMenuOption/types';
import { BottomModalRef } from '@components';

type AskAiBottomSheetProps = {
  userName?: string;
  notRepliedToPreviousMesssage?: boolean;
  onActionSelected?: (type: ActionType) => void;
  disableOverlayPress?: boolean;
  avatarUrl?: string;
  lastTextMessage?: Exclude<DBMessage, DateStampMessage>;
  onDismiss: () => void;
  otherUserData?: OtherProfile;
  chatRoomId?: string;
};

export enum ActionType {
  START_CONVERSATION = 'CONVERSATION_STARTER',
  PERSONALIZE_TEXT = 'PERSONALISED_MESSAGE',
  EXPLAIN_MESSAGE = 'EXPLAIN_MESSAGE',
  REPLY_TO_MESSAGE = 'REPLY_MESSAGE',
  TEXT_MESSAGE = 'TEXT_MESSAGE',
  IMAGE_MESSAGE = 'IMAGE_MESSAGE',
}

export type NewGenieViewProps = {
  chatRoomId: string;
  lastMessage?: Exclude<DBMessage, DateStampMessage>;
  selfId: number;
  selectedTab?: number;
  otherUserData?: ChatRoomUser;
  avatarUrl?: string;
  selectedMessage?: Exclude<DBMessage, DateStampMessage>;
  onCopyMessage?: (
    text: string,
    suggestionId?: string,
    requestId?: string,
    responseGroupId?: string,
    groupClass?: string
  ) => void;
  messageId?: string;
  actionType?: AIHelperCallbackEnum;
  clearAiHelperCallback?: () => void;
  setShowLinearGradientBg?: (show: boolean) => void;
};

export type AiListHeaderProps = {
  otherUserData?: ChatRoomUser;
  avatarUrl?: string;
};
export type FooterViewProps = {
  openAskAiBottomSheet: () => void;
  closeAskAiBottomSheet: () => void;
  onPressImageUpload: () => void;
  onSendImage: (localImagePath: string) => void;
  disabled: boolean;
  chatRoomId?: string;
};
export type AskAiLanguageBottomSheetProps = {
  ref: BottomModalRef;
  onLanguageListChage?: (languages: string[]) => void;
  selectedLanguages?: string[];
  onLangugageSave?: () => void;
  isSettingLanguage?: boolean;
};
export type { AskAiBottomSheetProps };
