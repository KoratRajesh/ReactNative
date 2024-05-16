import { Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';

import { InnerShadowView, Show, StyledText, TickIcon } from '@components';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import type { Props } from './types';

const TILE_BUTTON_SHADOW = {
  x: 0,
  y: dimensions[1],
};

const SelectablePersonTile = ({
  description,
  imageUrl,
  name,
  isSelected,
  onPress,
  showSelection = true,
}: Props) => {
  return (
    <Pressable style={styles.wrapper} onPress={onPress}>
      <View style={styles.imageWrapper}>
        <FastImage
          style={styles.image}
          source={
            imageUrl
              ? {
                  uri:
                    imageUrl ??
                    require('@assets/images/meme-swipe-screen/contact-icon.webp'),
                }
              : require('@assets/images/meme-swipe-screen/contact-icon.webp')
          }
        />
      </View>
      <View style={styles.detailsWrapper}>
        <StyledText style={styles.name} variant="b2-m">
          {name}
        </StyledText>
        <Show when={!!description}>
          <StyledText
            variant="b2"
            style={{
              ...styles.description,
              ...(isSelected ? styles.selectedDescription : null),
            }}
          >
            {description}
          </StyledText>
        </Show>
      </View>
      <Show when={showSelection}>
        <Show
          fallback={<View style={styles.unselectedButton} />}
          when={isSelected}
        >
          <InnerShadowView
            shadowOffset={TILE_BUTTON_SHADOW}
            style={styles.selectedButton}
          >
            <TickIcon
              color={colors._newColors.common.white}
              size={dimensions[3.5]}
            />
          </InnerShadowView>
        </Show>
      </Show>
    </Pressable>
  );
};

export default SelectablePersonTile;
