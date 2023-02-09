import { ReactNode, useReducer } from 'react';
import { Image, View } from 'react-native';
import { PortalHost } from '@gorhom/portal';

import {
  Button,
  CrossIcon,
  OutlinedText,
  Show,
  Stack,
  StyledText,
} from '@components';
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

  const hasListReachedLimit = mediaItems.size === maxItemsCount;
  const renderedSearchBar = hasListReachedLimit ? null : (
    <BottomSheetSearchBar selectedItems={mediaItems} onAdd={addMediaItem} />
  );

  const limitReachedMessage = `"Top ${maxItemsCount}" shows added to your profile`;

  return (
    <Stack gap={dimensions[3]} style={styles.wrapper}>
      <Stack gap={dimensions[5]}>
        <Stack gap={dimensions[2]} style={styles.header}>
          <OutlinedText shadowVariant="sm" variant="h2-pro">
            Add Movies/Shows
          </OutlinedText>
          <StyledText style={styles.headerSubTitle} variant="b2-m">
            {mediaItems.size} of {maxItemsCount} added
          </StyledText>
        </Stack>

        {renderedSearchBar}
      </Stack>

      <View style={styles.nonHeader}>
        <View style={styles.body}>
          <Show fallback={<NoItemPlaceholder />} when={isListNonEmpty}>
            <ItemRow items={mediaItems} maxItemsCount={maxItemsCount} />
          </Show>

          <Show when={hasListReachedLimit}>
            <Stack gap={dimensions[3]} style={styles.limitMessage}>
              <Image
                resizeMode="contain"
                source={require('@images/user-profile-edit-screen/success.webp')}
                style={styles.limitMessageImage}
              />

              <StyledText variant="b1-m">{limitReachedMessage}</StyledText>
            </Stack>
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
    </Stack>
  );
};

const NoItemPlaceholder = () => {
  return (
    <Stack gap={dimensions[5]} style={styles.emptyBodyContent}>
      <Image
        source={require('@images/user-profile-edit-screen/tv.webp')}
        style={styles.bodyImage}
      />
      <StyledText style={styles.emptyBodyText} variant="b1-m">
        Flaunt your binge list!
      </StyledText>
    </Stack>
  );
};

const ItemRow = ({ items, maxItemsCount }: ItemRowProps) => {
  const renderedItems: ReactNode[] = [];
  items.forEach((item) => {
    renderedItems.push(
      <View key={item.externalId} style={styles.rowItem}>
        <Image
          source={{ uri: item.thumbnailUrl }}
          style={styles.rowItemImage}
        />

        <View style={styles.rowItemIconButton}>
          <CrossIcon color={colors.white} size={dimensions[2.5]} />
        </View>
      </View>
    );
  });

  for (let index = 0; index < maxItemsCount - items.size; index++) {
    renderedItems.push(
      <View key={`empty-${index + items.size}`} style={styles.rowItem} />
    );
  }

  return (
    <Stack direction="row" gap={dimensions[3]}>
      {renderedItems}
    </Stack>
  );
};

export default BottomSheetContent;
