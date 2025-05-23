export type GuidelineItemProps = {
  label: string;
  uri: string;
  colorScheme: 'warningRed' | 'successGreen';
  type: string;
  parent: 'todos' | 'instructions';
};

export type Props = {
  parent: 'todos' | 'instructions';
};
