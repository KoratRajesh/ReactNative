import { Suspense } from 'react';
import { ActivityIndicator } from 'react-native';
import { Image } from 'expo-image';

import { IconButton } from '@components';
import { styles } from './styles';
import type { Props } from './types';
const MemeVibeIcon = ({ onPress }: Props) => {
  const renderedIcon = (
    <Suspense fallback={<ActivityIndicator />}>
      <Image
        source={require('@assets/images/meme-swipe-screen/memevibe.webp')}
        style={styles.image}
      />
    </Suspense>
  );

  return <IconButton icon={renderedIcon} size="md" onPress={onPress} />;
};

export default MemeVibeIcon;
