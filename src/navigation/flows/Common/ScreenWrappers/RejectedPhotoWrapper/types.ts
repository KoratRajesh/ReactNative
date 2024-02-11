export type Props = {
  canChallenge: boolean;
  profilePics: string[];
  onClickUpload: () => void;
  onClickChallenge: () => void;
  isTooltipVisible: boolean;
  isUnread: boolean;
  navigateToCSChatRoom: () => void;
  onPressIncognito: () => void;
};
