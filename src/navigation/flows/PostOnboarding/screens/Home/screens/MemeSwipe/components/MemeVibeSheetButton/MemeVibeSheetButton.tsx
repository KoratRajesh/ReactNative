import { Image } from 'react-native';

import { IconButton } from '@components';

import { useMemeVibeSheetRef } from '../../../../providers';

import styles from './styles';

const MemeVibeSheetButton = () => {
  const memeVibeSheetRef = useMemeVibeSheetRef();
  const openMemeVibeSheet = () => memeVibeSheetRef?.current?.present();

  return (
    <IconButton
      size="md"
      icon={
        <Image
          source={require('@assets/images/meme-swipe-screen/sparkles_.webp')}
          style={styles.icon}
        />
      }
      onPress={openMemeVibeSheet}
    />
  );
};

export default MemeVibeSheetButton;
