export type Props = {
  text: string;
  imageType: 'profile_setup' | 'meme_preference' | 'match_preference';
  onPress: () => void;
  isLoading: boolean;
};
