import { ReactNode, useReducer } from 'react';
import { Image, Pressable, View } from 'react-native';
import { Image as ExpoImage } from 'expo-image';
import { PortalHost } from '@gorhom/portal';

import { Button, CrossIcon, Show, StyledText } from '@components';
import BottomSheetSearchBar from '../BottomSheetSearchBar';

import { interestReducer } from '../../../../utils';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import type { ItemRowProps, Props } from './types';
import type { UnregisteredArtist } from '@types';

const stateInitializer = (sourceData: Map<string, UnregisteredArtist>) => {
  return { items: new Map(sourceData) };
};

const BottomSheetContent = ({ initialItems, maxItemsCount, onSave }: Props) => {
  const [{ items: musicItems }, dispatch] = useReducer(
    (state, payload) => interestReducer<UnregisteredArtist>(state, payload),
    initialItems,
    stateInitializer
  );

  const saveData = () => {
    onSave(musicItems);
  };

  const isListNonEmpty = musicItems.size > 0;
  const addArtist = (item: UnregisteredArtist) => {
    dispatch({ item, action: 'ADD' });
  };

  const removeArtist = (item: UnregisteredArtist) => {
    dispatch({ item, action: 'REMOVE' });
  };

  const hasListReachedLimit = musicItems.size === maxItemsCount;
  const limitReachedMessage = `"Top ${maxItemsCount}" artists added to your profile`;

  return (
    <View style={styles.wrapper}>
      <View style={styles.headerWrapper}>
        <View style={styles.header}>
          <StyledText variant="h3">Add Music Artists</StyledText>
          <StyledText style={styles.headerSubTitle} variant="b2-m">
            {musicItems.size} of {maxItemsCount} added
          </StyledText>
        </View>

        <Show when={!hasListReachedLimit}>
          <BottomSheetSearchBar selectedItems={musicItems} onAdd={addArtist} />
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
                items={musicItems}
                maxItemsCount={maxItemsCount}
                onRemove={removeArtist}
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

        {isListNonEmpty ? (
          <View style={styles.footer}>
            <Button
              colorScheme="purple"
              label="Save"
              size="sm"
              variant="primary"
              onPress={saveData}
            />
          </View>
        ) : null}

        <PortalHost name="artistSearchMenu" />
      </View>
    </View>
  );
};

const NoItemPlaceholder = () => {
  return (
    <View style={styles.emptyBodyContent}>
      <Image
        source={require('@images/user-profile-edit-screen/music.webp')}
        style={styles.bodyImage}
      />
      <StyledText style={styles.emptyBodyText} variant="b1-m">
        Top music artists that make up the soundtrack of your life
      </StyledText>
    </View>
  );
};

const ItemRow = ({ items, maxItemsCount, onRemove }: ItemRowProps) => {
  const renderedItems: ReactNode[] = [];
  items.forEach((item) => {
    const removeItem = () => {
      onRemove(item);
    };
    renderedItems.push(
      <View key={item.externalId} style={styles.rowItem}>
        <ExpoImage source={item.thumbnailUrl} style={styles.rowItemImage} />

        <View style={styles.rowItemIconButton}>
          <Pressable onPress={removeItem}>
            <CrossIcon color={colors.white} size={dimensions[4]} />
          </Pressable>
        </View>
      </View>
    );
  });

  for (let index = 0; index < maxItemsCount - items.size; index++) {
    renderedItems.push(
      <View key={`empty-${index + items.size}`} style={styles.emptyRowItem}>
        <ExpoImage
          source={require('@assets/images/user-profile-edit-screen/empty-music.webp')}
          style={{ height: dimensions[4], width: dimensions[4] }}
        />
      </View>
    );
  }

  return <View style={styles.row}>{renderedItems}</View>;
};

export default BottomSheetContent;
