import { Suspense } from 'react';
import { ActivityIndicator } from 'react-native';
import { Image } from 'expo-image';

import { IconButton, Show } from '@components';

import { useUserDetailsQuery } from '@hooks';

import styles from './styles';

import type { Props } from './types';

const HeaderProfileButton = ({ onPress }: Props) => {
  const renderedIcon = (
    <Suspense fallback={<ActivityIndicator />}>
      <Icon />
    </Suspense>
  );

  return <IconButton icon={renderedIcon} size="md" onPress={onPress} />;
};

const Icon = () => {
  const { data: userMedia } = useUserDetailsQuery({
    select: (data) => data.userMedia,
    // suspense: true,
  });
  console.log({ userMedia });
  return (
    <Show when={!!userMedia}>
      <Image
        contentFit="cover"
        source={userMedia!.length > 0 ? userMedia![0].photoUrl : ''}
        style={styles.image}
      />
    </Show>
  );
};

export default HeaderProfileButton;
