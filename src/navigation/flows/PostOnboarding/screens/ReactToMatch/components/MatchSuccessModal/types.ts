export type Props = {
  navigateToShortcutNextProfile?: () => void;
  navigateToPrevScreen: () => void;
  navigateToChatScreen: () => void;
  forShortcut?: boolean;
  routeParams: {
    matchId: number;
    matchName: string;
    matchProfilePicUrl: string;
    variant: 'blue' | 'green';
    action: string;
    chatRoomId: string;
  };
};
