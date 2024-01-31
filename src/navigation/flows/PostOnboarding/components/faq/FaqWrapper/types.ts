export type Props = {
  faqList: {
    title: string;
    body: string;
  }[];
  navigateToPrevScreen: () => void;
  sendCSMEssage: () => void;
  screen: 'settings' | 'ugc';
};
