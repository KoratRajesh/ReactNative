export type Props = {
  onPressSupervibe: () => void;
  onPressSchmooze: () => void;
  uri: string;
  flow: 'COMPLIMENT' | 'SUPERLIKE';
  userId: number;
  metaText: {
    header: string;
    body: string;
  };
};
