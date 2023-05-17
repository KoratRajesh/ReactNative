import { Pressable, View } from 'react-native';
import { Image } from 'expo-image';

import styles from './styles';
import { InnerShadowView, StyledText, TickIcon } from '@components';
import { colors, dimensions } from '@foundation';
import { RecentTileProps } from './types';
const RecentTile = ({
  imageUrl,
  name,
  isSelected,
  onPress,
  isContact,
}: RecentTileProps) => {
  const TILE_BUTTON_SHADOW = {
    x: 0,
    y: dimensions[1],
  };

  return (
    <Pressable onPress={onPress}>
      <View style={styles.wrapper}>
        <View>
          <Image
            style={isSelected ? styles.imageSelected : styles.imageUnSelected}
            source={
              isContact
                ? require('@assets/images/meme-swipe-screen/contact-icon.webp')
                : imageUrl
            }
          />
          {isSelected ? (
            <InnerShadowView
              shadowOffset={TILE_BUTTON_SHADOW}
              style={styles.innerShadowStyles}
            >
              <TickIcon color={colors.black} size={dimensions[4]} />
            </InnerShadowView>
          ) : null}
        </View>
        <StyledText
          variant="c1-m"
          style={{
            color: isSelected ? colors.onyx : colors.black,
            textAlign: 'center',
          }}
        >
          {name.length > 8 ? `${name.slice(0, 8)}..` : name}
        </StyledText>
      </View>
    </Pressable>
  );
};

export default RecentTile;
