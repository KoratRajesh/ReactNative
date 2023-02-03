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
import { UnregisteredArtist } from '@types';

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
  const addMediaItem = (item: UnregisteredArtist) => {
    dispatch({ item, action: 'ADD' });
  };

  const hasListReachedLimit = musicItems.size === maxItemsCount;
  const renderedSearchBar = hasListReachedLimit ? null : (
    <BottomSheetSearchBar selectedItems={musicItems} onAdd={addMediaItem} />
  );

  const limitReachedMessage = `"Top ${maxItemsCount}" artists added to your profile`;

  return (
    <Stack gap={dimensions[3]} style={styles.wrapper}>
      <Stack gap={dimensions[5]}>
        <Stack gap={dimensions[2]} style={styles.header}>
          <OutlinedText shadowVariant="sm" variant="h2-pro">
            Add Music Artists
          </OutlinedText>
          <StyledText style={styles.headerSubTitle} variant="b2-m">
            {musicItems.size} of {maxItemsCount} added
          </StyledText>
        </Stack>

        {renderedSearchBar}
      </Stack>

      <View style={styles.nonHeader}>
        <View style={styles.body}>
          <Show fallback={<NoItemPlaceholder />} when={isListNonEmpty}>
            <ItemRow items={musicItems} maxItemsCount={maxItemsCount} />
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

        <PortalHost name="artistSearchMenu" />
      </View>
    </Stack>
  );
};

const NoItemPlaceholder = () => {
  return (
    <Stack gap={dimensions[5]} style={styles.emptyBodyContent}>
      <Image
        source={require('@images/user-profile-edit-screen/music.webp')}
        style={styles.bodyImage}
      />
      <StyledText style={styles.emptyBodyText} variant="b1-m">
        Top music artists that make up the soundtrack of your life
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
