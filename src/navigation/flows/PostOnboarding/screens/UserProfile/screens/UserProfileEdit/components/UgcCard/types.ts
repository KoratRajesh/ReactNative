export type CardProps = {
  uri: string;
  onSubmit: () => void;
};
export type FeaturedCreatorCardProps = CardProps & {
  hasHandle: boolean;
};

export type Props = {
  navigateToUgc: () => void;
};
