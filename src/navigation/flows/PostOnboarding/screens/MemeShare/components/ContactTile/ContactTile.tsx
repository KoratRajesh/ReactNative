import { View, Pressable } from 'react-native';
import { Image } from 'expo-image';
import styles from './styles';
import { InnerShadowView, Show, StyledText, TickIcon } from '@components';
import { Props } from './types';
import { borderRadii, colors, dimensions } from '@foundation';

const ContactTile = ({
  name,
  phoneNumber,
  isSelected,
  onPress,
  imageAvailable,
  image,
}: Props) => {
  const TILE_BUTTON_SHADOW = {
    x: 0,
    y: dimensions[1],
  };

  return (
    <Pressable style={styles.wrapper} onPress={onPress}>
      <Image
        style={styles.icon}
        source={
          imageAvailable && image
            ? { uri: image }
            : require('@assets/images/meme-swipe-screen/contact-icon.webp')
        }
      />
      <View style={styles.infoWrapper}>
        <StyledText
          variant="b2-m"
          style={{
            color: isSelected ? colors.trexPurple : colors.vampireBlack,
          }}
        >
          {name}
        </StyledText>
        <StyledText
          variant="b2"
          style={{
            color: isSelected ? colors.lilacPurple : colors.philippineGray,
            marginTop: dimensions[1],
          }}
        >
          {phoneNumber}
        </StyledText>
      </View>
      <View
        style={{
          borderColor: isSelected ? colors.vampireBlack : colors.onyx,
          height: dimensions[4],
          width: dimensions[4],
          borderRadius: borderRadii.full,
        }}
      >
        <Show
          fallback={<View style={styles.unselectedButton} />}
          when={isSelected}
        >
          <InnerShadowView
            shadowOffset={TILE_BUTTON_SHADOW}
            style={styles.selectedButton}
          >
            <TickIcon color={colors.black} size={dimensions[3]} />
          </InnerShadowView>
        </Show>
      </View>
    </Pressable>
  );
};

export default ContactTile;
