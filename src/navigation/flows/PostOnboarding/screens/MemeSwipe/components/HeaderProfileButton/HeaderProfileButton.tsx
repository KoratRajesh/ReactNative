import { ActivityIndicator, Image } from 'react-native';

import { IconButton, Show } from '@components';
import { useUserDetailsQuery } from '@hooks';

import styles from './styles';

const HeaderProfileButton = () => {
  // TODO: Add press listener
  return <IconButton icon={<Icon />} />;
};

const Icon = () => {
  const { data, isFetching, isError } = useUserDetailsQuery();
  const imageUrl = isFetching ? '' : data.profilePhotoUrl;

  return (
    <Show fallback={<ActivityIndicator />} when={!isFetching && !isError}>
      <Image source={{ uri: imageUrl }} style={styles.image} />
    </Show>
  );
};

export { HeaderProfileButton };
