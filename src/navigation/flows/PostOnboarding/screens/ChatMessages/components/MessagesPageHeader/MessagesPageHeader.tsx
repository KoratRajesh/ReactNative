import { Pressable, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';

import { BackWithShaftIcon, OutlinedText, TopNavIconButton } from '@components';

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
        icon={<BackWithShaftIcon size={dimensions[5]} />}
        size="md"
        hitSlop={{
          top: dimensions[2],
          bottom: dimensions[2],
          left: dimensions[2],
          right: dimensions[2],
        }}
        onPress={onBackPress}
      />
      <View
        style={{
          flex: 1,
          alignItems: 'flex-start',
          justifyContent: 'flex-start',
        }}
      >
        <Pressable style={styles.headingWrapper} onPress={onProfilePress}>
          {/* TODO: Use image icon component here */}
          {<FastImage source={{ uri: avatarUrl }} style={styles.image} />}
          <View style={{ gap: dimensions[1] }}>
            <OutlinedText debounce variant="h3-pro">
              {name}
            </OutlinedText>
          </View>
        </Pressable>
      </View>
      {rightButton}
    </View>
  );
};

export default MessagesPageHeader;
