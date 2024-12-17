export type Props = {
  navigateToPrevScreen: () => void;
  navigateToChatScreen: () => void;
  navigateToMatchProfile: () => void;
  routeParams: {
    matchId: number;
    matchName: string;
    matchProfilePicUrl: string;
    variant: 'blue' | 'green';
    action: string;
    chatRoomId: string;
  };
};
