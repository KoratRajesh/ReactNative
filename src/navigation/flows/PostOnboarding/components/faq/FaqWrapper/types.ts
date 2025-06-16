export type Props = {
  faqList: {
    title: string;
    body: string;
    visibleFor: string[];
  }[];
  navigateToPrevScreen: () => void;
  sendCSMEssage: () => void;
  screen: 'settings' | 'ugc';
};
