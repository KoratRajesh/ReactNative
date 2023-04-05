import { Pressable, View } from 'react-native';
import { Image } from 'expo-image';
import { InnerShadowView, Show, StyledText, TickIcon } from '@components';
import { borderRadii, colors, dimensions } from '@foundation';
import styles from './styles';
import { ChatShareProps } from './types';

const ChatShareTile = ({
  imageUrl,
  name,
  isSelected,
  onPress,
}: ChatShareProps) => {
  const TILE_BUTTON_SHADOW = {
    x: 0,
    y: dimensions[1],
  };
  return (
    <Pressable style={styles.wrapper} onPress={onPress}>
      <Image source={imageUrl} style={styles.icon} />
      <StyledText style={styles.infoWrapper}>{name}</StyledText>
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

export default ChatShareTile;
