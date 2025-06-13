import { Pressable, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';

import { InnerShadowView, Show, StyledText, TickIcon } from '@components';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import type { Props } from './types';

const TILE_BUTTON_SHADOW = {
  x: 0,
  y: dimensions[1],
};

const ITEM_NAME_CHAR_LIMIT = 8;
const SelectablePersonTile = ({
  description,
  imageUrl,
  name,
  isSelected,
  onPress,
  showSelection = true,
  listType = 'horizontal',
}: Props) => {
  const userName =
    name.length <= ITEM_NAME_CHAR_LIMIT || listType === 'vertical'
      ? name
      : `${name.substring(0, ITEM_NAME_CHAR_LIMIT)}...`;
  return (
    <Pressable
      style={listType === 'vertical' ? styles.vWrapper : styles.hWrapper}
      onPress={onPress}
    >
      <View style={styles.imageWrapper}>
        <FastImage
          style={styles.image}
          source={
            imageUrl
              ? {
                  uri: imageUrl.includes('cloudinary')
                    ? `https://drogon.schmooze.tech/v1/third-party/s3/cloudinary-ex/?source=chatlist&url=${encodeURIComponent(
                        imageUrl
                      )}`
                    : imageUrl,
                }
              : require('@assets/images/meme-swipe-screen/contact-icon.webp')
          }
        />
        {listType === 'horizontal' ? (
          <Show when={showSelection}>
            <Show
              fallback={<View style={styles.hUnselectedButton} />}
              when={isSelected}
            >
              <InnerShadowView
                shadowOffset={TILE_BUTTON_SHADOW}
                style={styles.hSelectedButton}
              >
                <TickIcon color={colors.common.white} size={dimensions[2]} />
              </InnerShadowView>
            </Show>
          </Show>
        ) : null}
      </View>
      <View
        style={
          listType === 'vertical'
            ? styles.vDetailsWrapper
            : styles.hDetailsWrapper
        }
      >
        <StyledText
          numberOfLines={1}
          style={styles.name}
          variant={listType === 'vertical' ? 'b2-m' : 'c1-m'}
        >
          {userName}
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
      {listType === 'vertical' ? (
        <Show when={showSelection}>
          <Show
            fallback={<View style={styles.vUnselectedButton} />}
            when={isSelected}
          >
            <InnerShadowView
              shadowOffset={TILE_BUTTON_SHADOW}
              style={styles.vSelectedButton}
            >
              <TickIcon color={colors.common.white} size={dimensions[3.5]} />
            </InnerShadowView>
          </Show>
        </Show>
      ) : null}
    </Pressable>
  );
};

export default SelectablePersonTile;
