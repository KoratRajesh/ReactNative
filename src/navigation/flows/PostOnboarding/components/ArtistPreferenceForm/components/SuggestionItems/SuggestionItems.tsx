import { PlusIcon, Show, StyledText, TickIcon } from '@components';
import { colors, dimensions } from '@foundation';
import { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { ItemRowProps } from './types';
import styles from './styles';
import { LinearGradient } from 'expo-linear-gradient';

const SuggestionItems = ({ items, maxItemsCount, onClick }: ItemRowProps) => {
  const renderedItems: ReactNode[] = [];
  items.forEach((item) => {
    const onClickItem = () => {
      onClick(item);
    };
    renderedItems.push(
      <View key={item?.externalId ?? ''} style={styles.rowItem}>
        <Pressable style={styles.rowItemImage} onPress={onClickItem}>
          <View>
            <FastImage
              defaultSource={require('@assets/images/user-profile-edit-screen/empty-music.webp')}
              source={{ uri: item?.thumbnailUrl, cache: 'web' }}
              style={styles.coverImage}
            />
            <Show when={item?.isSelected}>
              <View style={styles.selectedItem} />
            </Show>
          </View>
          <StyledText
            numberOfLines={2}
            style={styles.artiestName}
            variant="c1-m"
          >
            {item?.name}
          </StyledText>
        </Pressable>

        <Show
          fallback={<PlusButton onClickItem={onClickItem} />}
          when={item?.isSelected}
        >
          <TickButton />
        </Show>
      </View>
    );
  });

  for (let index = 0; index < maxItemsCount - items.length; index++) {
    renderedItems.push(
      <View key={`empty-${index + items.length}`} style={styles.emptyRowItem}>
        <FastImage
          source={require('@assets/images/user-profile-edit-screen/empty-music.webp')}
          style={{ height: dimensions[4], width: dimensions[4] }}
        />
      </View>
    );
  }

  return <View style={styles.row}>{renderedItems}</View>;
};

export default SuggestionItems;

const TickButton = () => (
  <LinearGradient
    colors={['#219557', '#3DB41F']}
    style={styles.rowItemIconButton}
  >
    <TickIcon color={colors.common.white} size={dimensions[3]} />
  </LinearGradient>
);

const PlusButton = ({ onClickItem }) => (
  <Pressable style={styles.rowItemIconButton} onPress={onClickItem}>
    <PlusIcon color={colors.common.white} size={dimensions[3]} />
  </Pressable>
);
