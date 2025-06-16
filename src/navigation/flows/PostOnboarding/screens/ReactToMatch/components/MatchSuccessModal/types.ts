export type Props = {
  navigateToPrevScreen: () => void;
  navigateToChatScreen: () => void;
  routeParams: {
    matchId: number;
    matchName: string;
    matchProfilePicUrl: string;
    variant: 'blue' | 'green';
    action: string;
    chatRoomId: string;
  };
};
