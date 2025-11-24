import { Pressable, View } from 'react-native';
import FastImage, { Source } from '@d11/react-native-fast-image';

import { BackWithShaftIcon, OutlinedText, TopNavIconButton } from '@components';

import styles from './styles';
import { dimensions } from '@foundation';

import type { Props } from './types';
import { useMemo } from 'react';

const MessagesPageHeader = ({
  avatarUrl,
  name,
  rightButton,
  onBackPress,
  onProfilePress,
  matchtype,
}: Props) => {
  const badgeSource: Source | null = useMemo(() => {
    switch (matchtype) {
      case 'COMPLIMENT':
        return require('@assets/images/chat-list-screen/compliment-s.webp');
      case 'SUPERLIKE':
        return require('@assets/images/chat-list-screen/suopervibe-s.webp');
      case 'POKE':
        return require('@assets/images/poke/circularPoke.webp');
      default:
        return null;
    }
  }, [matchtype]);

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
          <View>
            {<FastImage source={{ uri: avatarUrl }} style={styles.image} />}
            {badgeSource ? (
              <FastImage
                resizeMode="contain"
                source={badgeSource}
                style={styles.icon}
              />
            ) : null}
          </View>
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
