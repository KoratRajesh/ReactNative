import { Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';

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
  isDeleted,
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
        {<FastImage source={{ uri: avatarUrl }} style={styles.image} />}
        <View style={{ gap: dimensions[1] }}>
          <StyledText variant="h3">
            {isDeleted ? 'Deleted User' : name}
          </StyledText>
          {isDeleted ? <StyledText variant="c1-m">{name}</StyledText> : null}
        </View>
      </Pressable>
      {rightButton}
    </View>
  );
};

export default MessagesPageHeader;
