import { Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import { IconButton } from '@components';

import styles from './styles';

import type { NavigationProp } from '../../types';

const MemeVibeSheetButton = () => {
  const navigation = useNavigation<NavigationProp>();
  const navigateToMemeVibeScreen = () => {
    navigation.navigate('MemePreferences');
  };

  return (
    <IconButton
      size="md"
      icon={
        <Image
          source={require('@assets/images/meme-swipe-screen/vibe.webp')}
          style={styles.icon}
        />
      }
      onPress={navigateToMemeVibeScreen}
    />
  );
};

export default MemeVibeSheetButton;
