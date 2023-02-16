import { Suspense } from 'react';
import { ActivityIndicator, Image } from 'react-native';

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

  return <IconButton icon={renderedIcon} onPress={onPress} />;
};

const Icon = () => {
  const { data: imageUrl } = useUserDetailsQuery({
    select: (userData) => userData.profilePhotoUrl,
    suspense: true,
  });

  return (
    <Show when={!!imageUrl}>
      <Image source={{ uri: imageUrl }} style={styles.image} />
    </Show>
  );
};

export default HeaderProfileButton;
