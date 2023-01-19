import { Suspense } from 'react';
import { ActivityIndicator, Image } from 'react-native';

import { IconButton, Show } from '@components';

import { useUserDetailsQuery } from '@hooks';

import styles from './styles';

import { Props } from './types';

const HeaderProfileButton = ({ onPress }: Props) => {
  const renderedIcon = (
    <Suspense fallback={<ActivityIndicator />}>
      <Icon />
    </Suspense>
  );

  return <IconButton icon={renderedIcon} onPress={onPress} />;
};

const Icon = () => {
  const { data, isError } = useUserDetailsQuery({ suspense: true });
  const imageUrl = data.profilePhotoUrl;

  return (
    <Show when={!isError}>
      <Image source={{ uri: imageUrl }} style={styles.image} />
    </Show>
  );
};

export { HeaderProfileButton };
