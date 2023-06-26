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
  const { data } = useUserDetailsQuery({
    // suspense: true,
  });
  return (
    <Show when={!!data?.userMedia}>
      <Image
        contentFit="cover"
        style={styles.image}
        source={
          data && data.userMedia.length > 0 ? data?.userMedia[0].photoUrl : ''
        }
      />
    </Show>
  );
};

export default HeaderProfileButton;
