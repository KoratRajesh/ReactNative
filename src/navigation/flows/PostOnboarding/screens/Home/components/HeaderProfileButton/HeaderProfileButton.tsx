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
  const { data: profilePic } = useUserDetailsQuery({
    select: (userData) => userData.userMedia[0],
    suspense: true,
  });

  return (
    <Show when={!!profilePic}>
      <Image
        contentFit="cover"
        source={profilePic?.photoUrl}
        style={styles.image}
      />
    </Show>
  );
};

export default HeaderProfileButton;
