import * as Haptics from 'expo-haptics';
import { TopNavIconButton } from '@components';
import type { Props } from './types';
import LikeThumbIcon from './LikeThumbIcon';

const LikeThumbButton = ({ onTapLike, size = 'md', isActive }: Props) => {
  const onPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onTapLike();
  };

  return (
    <TopNavIconButton
      withBackground
      colorScheme="blue"
      showShadow={!isActive}
      size={size}
      icon={
        <LikeThumbIcon isActive={isActive} size={size === 'md' ? 16 : 12} />
      }
      onPress={onPress}
    />
  );
};

export default LikeThumbButton;

// 3 times visit modal: Schmooze
