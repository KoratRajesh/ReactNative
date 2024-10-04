export type Props = {
  showHeader?: boolean;
  onChange: (isSelected: boolean, id: string) => void;
  channels: {
    id: string;
    name: string;
    isNotificationOn: boolean;
  }[];
};

export type CommonProps = {
  showHeader?: boolean;
};
