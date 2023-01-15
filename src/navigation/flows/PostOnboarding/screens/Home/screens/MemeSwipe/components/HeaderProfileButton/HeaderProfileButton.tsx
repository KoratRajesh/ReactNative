import { ActivityIndicator, Image } from 'react-native';

import { IconButton, Show } from '@components';
import { useUserDetailsQuery } from '@hooks';

import styles from './styles';

import { Props } from './types';

const HeaderProfileButton = ({ onPress }: Props) => {
  return <IconButton icon={<Icon />} onPress={onPress} />;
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
