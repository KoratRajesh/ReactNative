export type Props = {
  header: string;
  onChange: (isSelected: boolean, id: string) => void;
  channels: {
    id: string;
    name: string;
    isNotificationOn: boolean;
  }[];
};

export type CommonProps = {
  header: string;
};
