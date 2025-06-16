export type Props = {
  onPress: () => void;
};

export type SingleCardProps = {
  data: {
    title: string;
    description: string;
    url: string;
    blurredUrl: string;
  };
};
