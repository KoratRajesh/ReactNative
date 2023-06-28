import { View } from 'react-native';
import { Image } from 'expo-image';

import {
  BackWithShaftIcon,
  IconButton,
  OutlinedText,
  TopNavIconButton,
} from '@components';

import styles from './styles';
import { dimensions } from '@foundation';

import type { Props } from './types';

const MessagesPageHeader = ({
  avatarUrl,
  name,
  rightButton,
  onBackPress,
  onProfilePress,
}: Props) => {
  console.log({ avatarUrl });
  return (
    <View style={styles.header}>
      <TopNavIconButton
        icon={<BackWithShaftIcon size={dimensions[4]} />}
        size="md"
        onPress={onBackPress}
      />
      <View style={styles.headingWrapper}>
        {/* TODO: Use image icon component here */}
        <IconButton
          icon={<Image source={avatarUrl} style={styles.image} />}
          size="md"
          onPress={onProfilePress}
        />
        <OutlinedText shadowVariant="sm" variant="h2-pro">
          {name}
        </OutlinedText>
      </View>
      {rightButton}
    </View>
  );
};

export default MessagesPageHeader;
