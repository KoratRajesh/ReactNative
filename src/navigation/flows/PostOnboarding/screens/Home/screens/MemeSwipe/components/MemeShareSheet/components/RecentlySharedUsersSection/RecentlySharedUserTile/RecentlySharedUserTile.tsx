import { Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';

import { Show, StyledText, TickIcon } from '@components';

import { colors, dimensions } from '@foundation';
import styles from './styles';

import type { Props } from './types';

const MAX_CHAR_COUNT = 8;

const RecentlySharedUserTile = ({
  imageUrl,
  isSelected,
  isPhoneContact,
  name,
  onPress,
}: Props) => {
  const displayedName =
    name.length > MAX_CHAR_COUNT ? `${name.slice(0, MAX_CHAR_COUNT)}..` : name;

  return (
    <Pressable style={styles.wrapper} onPress={onPress}>
      <View
        style={[
          styles.imageWrapper,
          isSelected ? styles.selectedImageWrapper : null,
        ]}
      >
        <FastImage
          style={styles.image}
          source={
            isPhoneContact
              ? require('@assets/images/meme-swipe-screen/contact-icon.webp')
              : imageUrl
          }
        />
        <Show when={isSelected}>
          <View style={styles.tickWrapper}>
            <TickIcon color={colors.black} size={dimensions[2.5]} />
          </View>
        </Show>
      </View>
      <StyledText
        variant="c1-m"
        style={{
          ...styles.label,
          ...(isSelected ? styles.selectedLabel : null),
        }}
      >
        {displayedName}
      </StyledText>
    </Pressable>
  );
};

export default RecentlySharedUserTile;
