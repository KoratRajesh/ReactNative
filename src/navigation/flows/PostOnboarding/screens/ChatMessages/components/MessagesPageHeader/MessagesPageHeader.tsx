import { Pressable, View } from 'react-native';
import { Image } from 'expo-image';

import { BackWithShaftIcon, StyledText, TopNavIconButton } from '@components';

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
  return (
    <View style={styles.header}>
      <TopNavIconButton
        icon={<BackWithShaftIcon size={dimensions[4]} />}
        size="md"
        onPress={onBackPress}
      />
      <Pressable style={styles.headingWrapper} onPress={onProfilePress}>
        {/* TODO: Use image icon component here */}
        {<Image source={avatarUrl} style={styles.image} />}
        <StyledText variant="h3">{name}</StyledText>
      </Pressable>
      {rightButton}
    </View>
  );
};

export default MessagesPageHeader;
