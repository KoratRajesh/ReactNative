export interface Props {
  createdAt: number;
  profilePicUrl: string;
  name: string;
  onPress?: () => void;
}

export interface RingProps {
  percent: number;
}
