import { PlusIcon, Show, TickIcon } from '@components';
import { colors, dimensions } from '@foundation';
import { ReactNode, useCallback, useMemo } from 'react';
import { Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { ItemRowProps } from './types';
import styles from './styles';
import { LinearGradient } from 'expo-linear-gradient';
import { InitWatchlist } from '@types';

const MAX_ITEMS = 4;

const SuggestionItems = ({ items, onClick, selectedItems }: ItemRowProps) => {
  const onClickItem = useCallback(
    (movie: InitWatchlist) => {
      onClick(movie);
    },
    [onClick]
  );

  const renderedItems = useMemo(() => {
    const renderedItems: ReactNode[] = [];
    const moviesToRender = items.slice(0, MAX_ITEMS);

    moviesToRender.forEach((item) => {
      const imgSource = item.thumbnailUrl;
      renderedItems.push(
        <View key={item?.externalId ?? ''} style={styles.rowItem}>
          <Pressable
            style={styles.rowItemImage}
            onPress={() => onClickItem(item)}
          >
            <FastImage
              source={{ uri: imgSource, cache: 'web' }}
              style={{ aspectRatio: 0.7, width: '100%', borderRadius: 6 }}
            />
            <Show when={selectedItems.has(item?.externalId ?? '')}>
              <View style={[styles.selectedItem, styles.rowItemImage]} />
            </Show>
          </Pressable>
          <Show
            fallback={<PlusButton onClickItem={onClickItem} />}
            when={selectedItems.has(item?.externalId ?? '')}
          >
            <TickButton />
          </Show>
        </View>
      );
    });

    return renderedItems;
  }, [items, onClickItem, selectedItems]);

  const renderedView = useMemo(() => {
    return <View style={styles.row}>{renderedItems}</View>;
  }, [renderedItems]);

  return renderedView;
};

export default SuggestionItems;

const TickButton = () => (
  <LinearGradient
    colors={['#219557', '#3DB41F']}
    style={styles.rowItemIconButton}
  >
    <View>
      <TickIcon color={colors.common.white} size={dimensions[3]} />
    </View>
  </LinearGradient>
);

const PlusButton = ({ onClickItem }) => (
  <Pressable style={styles.rowItemIconButton} onPress={onClickItem}>
    <PlusIcon color={colors.common.white} size={dimensions[3]} />
  </Pressable>
);
