import { View } from 'react-native';
import { Image } from 'expo-image';

import {
  BackWithShaftIcon,
  IconButton,
  MenuHorizontalIcon,
  OutlinedText,
} from '@components';

import styles from './styles';
import { dimensions } from '@foundation';

import type { Props } from './types';

const PageHeader = ({
  avatarUrl,
  name,
  onBackPress,
  onProfilePress,
}: Props) => {
  return (
    <View style={styles.header}>
      <IconButton
        icon={<BackWithShaftIcon size={dimensions[4]} />}
        size="md"
        onPress={onBackPress}
      />
      <View style={styles.headingWrapper}>
        <IconButton
          icon={<Image source={avatarUrl} style={styles.image} />}
          size="md"
          onPress={onProfilePress}
        />
        <OutlinedText shadowVariant="sm" variant="h2-pro">
          {name}
        </OutlinedText>
      </View>
      <IconButton
        icon={<MenuHorizontalIcon size={dimensions[4]} />}
        size="md"
      />
    </View>
  );
};

export default PageHeader;
