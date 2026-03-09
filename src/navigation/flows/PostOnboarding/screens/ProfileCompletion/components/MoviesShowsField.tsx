import { Keyboard, StyleSheet, View } from 'react-native';
import { dimensions } from '@foundation';
import FieldHeader from './FieldHeader';
import { useEffect, useRef, useState } from 'react';
import {
  WatchlistItem,
  WatchlistPreferenceRef,
} from '@navigation/flows/PostOnboarding/components/WatchlistPreferencesForm/types';
import WatchlistPreferencesForm from '@navigation/flows/PostOnboarding/components/WatchlistPreferencesForm/WatchlistPreferencesForm';
import SearchTermProvider from '@navigation/flows/Onboarding/screens/ArtistPreferences/providers/SearchTermValueContext';
import Constants from 'expo-constants';

const ITEMS_MAX_COUNT: number =
  Constants.expoConfig?.extra?.userPlaylistMaxCount;

import { RenderedComponentProps } from '../types';

const MoviesShowsField = ({
  onValueChange,
  onSearchFocus,
}: RenderedComponentProps) => {
  // const [loading, setLoading] = useState(false);
  const [count, setCount] = useState(0);
  const watchlistRef = useRef<WatchlistPreferenceRef>(null);

  useEffect(() => {
    const sub = Keyboard.addListener('keyboardDidShow', () => {
      onSearchFocus?.();
    });
    return () => sub.remove();
  }, [onSearchFocus]);

  const onUploadSuccess = () => {
    // setLoading(false);
  };

  const handleCountChange = (
    mapSize: number,
    items: Map<number, WatchlistItem>
  ) => {
    setCount(mapSize);
    if (items) {
      const itemsArray = Array.from(items.values());
      onValueChange(
        mapSize > 0,
        {
          watchlist: {
            entities: itemsArray.map((item) => ({
              externalId: item.externalId,
              type: item.type,
            })),
            externalSource: itemsArray[0]?.externalSource,
          },
        },
        { watchlist: itemsArray }
      );
    }
  };

  return (
    <View style={styles.wrap}>
      <FieldHeader
        field="moviesShows"
        subTitle={`${count} of ${ITEMS_MAX_COUNT} added to your profile`}
      />
      <WatchlistPreferencesForm
        ref={watchlistRef}
        hideHeader
        flow="edit-profile"
        handleCountChange={handleCountChange}
        onSuccess={onUploadSuccess}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { flex: 1, gap: dimensions[6], padding: dimensions[5] },
});

const MoviesShowsFieldWithContext = (props: RenderedComponentProps) => (
  <SearchTermProvider>
    <MoviesShowsField {...props} />
  </SearchTermProvider>
);

export default MoviesShowsFieldWithContext;
