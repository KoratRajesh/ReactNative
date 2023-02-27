import { ReactNode, useReducer } from 'react';
import { Image, Pressable, View } from 'react-native';
import { Image as ExpoImage } from 'expo-image';
import { PortalHost } from '@gorhom/portal';

import { Button, CrossIcon, OutlinedText, Show, StyledText } from '@components';
import BottomSheetSearchBar from '../BottomSheetSearchBar';

import { interestReducer } from '../../../../utils';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import { ItemRowProps, Props } from './types';
import { UnregisteredWatchlistItem } from '@types';

const stateInitializer = (
  sourceData: Map<number, UnregisteredWatchlistItem>
) => {
  return { items: new Map(sourceData) };
};

const BottomSheetContent = ({ initialItems, maxItemsCount, onSave }: Props) => {
  const [{ items: mediaItems }, dispatch] = useReducer(
    (state, payload) =>
      interestReducer<UnregisteredWatchlistItem>(state, payload),
    initialItems,
    stateInitializer
  );

  const saveData = () => {
    onSave(mediaItems);
  };

  const isListNonEmpty = mediaItems.size > 0;
  const addMediaItem = (item: UnregisteredWatchlistItem) => {
    dispatch({ item, action: 'ADD' });
  };

  const removeMediaItem = (item: UnregisteredWatchlistItem) => {
    dispatch({ item, action: 'REMOVE' });
  };

  const hasListReachedLimit = mediaItems.size === maxItemsCount;
  const limitReachedMessage = `"Top ${maxItemsCount}" shows added to your profile`;

  return (
    <View style={styles.wrapper}>
      <View style={styles.headerWrapper}>
        <View style={styles.header}>
          <OutlinedText shadowVariant="sm" variant="h2-pro">
            Add Movies/Shows
          </OutlinedText>
          <StyledText style={styles.headerSubTitle} variant="b2-m">
            {mediaItems.size} of {maxItemsCount} added
          </StyledText>
        </View>

        <Show when={!hasListReachedLimit}>
          <BottomSheetSearchBar
            selectedItems={mediaItems}
            onAdd={addMediaItem}
          />
        </Show>
      </View>

      <View
        style={[
          styles.nonHeader,
          hasListReachedLimit ? null : styles.nonHeaderIncomplete,
        ]}
      >
        <View style={styles.body}>
          <Show fallback={<NoItemPlaceholder />} when={isListNonEmpty}>
            <View style={styles.rowWrapper}>
              <ItemRow
                items={mediaItems}
                maxItemsCount={maxItemsCount}
                onRemove={(item) => {
                  removeMediaItem(item);
                }}
              />
            </View>
          </Show>

          <Show when={hasListReachedLimit}>
            <View style={styles.limitMessage}>
              <Image
                resizeMode="contain"
                source={require('@images/user-profile-edit-screen/success.webp')}
                style={styles.limitMessageImage}
              />

              <StyledText variant="b1-m">{limitReachedMessage}</StyledText>
            </View>
          </Show>
        </View>

        <View style={styles.footer}>
          <Button
            colorScheme="purple"
            label="Save"
            size="sm"
            variant="primary"
            onPress={saveData}
          />
        </View>

        <PortalHost name="mediaSearchMenu" />
      </View>
    </View>
  );
};

const NoItemPlaceholder = () => {
  return (
    <View style={styles.emptyBodyContent}>
      <Image
        source={require('@images/user-profile-edit-screen/tv.webp')}
        style={styles.bodyImage}
      />
      <StyledText style={styles.emptyBodyText} variant="b1-m">
        Flaunt your binge list!
      </StyledText>
    </View>
  );
};

const ItemRow = ({ items, maxItemsCount, onRemove }: ItemRowProps) => {
  const renderedItems: ReactNode[] = [];
  items.forEach((item) => {
    renderedItems.push(
      <View key={item.externalId} style={styles.rowItem}>
        <ExpoImage source={item.thumbnailUrl} style={styles.rowItemImage} />
        <View style={styles.rowItemIconButton}>
          <Pressable
            onPress={() => {
              onRemove(item);
            }}
          >
            <CrossIcon color={colors.white} size={dimensions[4]} />
          </Pressable>
        </View>
      </View>
    );
  });

  for (let index = 0; index < maxItemsCount - items.size; index++) {
    renderedItems.push(
      <View key={`empty-${index + items.size}`} style={styles.rowItem} />
    );
  }

  return <View style={styles.row}>{renderedItems}</View>;
};

export default BottomSheetContent;
