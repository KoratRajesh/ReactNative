export type GuidelineItemProps = {
  label: string;
  uri: string;
  colorScheme: 'warningRed' | 'successGreen';
  type: string;
};

export type Props = {
  parent: 'todos' | 'instructions';
};
