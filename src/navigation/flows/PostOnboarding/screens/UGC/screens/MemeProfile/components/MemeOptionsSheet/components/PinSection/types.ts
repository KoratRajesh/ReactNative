export type Props = {
  setIsLoading: React.Dispatch<React.SetStateAction<boolean>>;
  onClose: () => void;
  ugcMemeId: number;
  isPinned: boolean;
  children: React.ReactNode;
  onPress?: () => void;
};
