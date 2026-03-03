import { StyleSheet, View } from 'react-native';
import { dimensions } from '@foundation';
import FieldHeader from './FieldHeader';
import { useRef, useState } from 'react';
import { WatchlistPreferenceRef } from '@navigation/flows/PostOnboarding/components/WatchlistPreferencesForm/types';
import WatchlistPreferencesForm from '@navigation/flows/PostOnboarding/components/WatchlistPreferencesForm/WatchlistPreferencesForm';
import SearchTermProvider from '@navigation/flows/Onboarding/screens/ArtistPreferences/providers/SearchTermValueContext';
import Constants from 'expo-constants';

const ITEMS_MAX_COUNT: number =
  Constants.expoConfig?.extra?.userPlaylistMaxCount;

const MoviesShowsField = () => {
  // const [loading, setLoading] = useState(false);
  const [count, setCount] = useState(0);
  const watchlistRef = useRef<WatchlistPreferenceRef>(null);

  const onUploadSuccess = () => {
    // setLoading(false);
  };

  const handleCountChange = (mapSize: number) => {
    setCount(mapSize);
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

const MoviesShowsFieldWithContext = () => (
  <SearchTermProvider>
    <MoviesShowsField />
  </SearchTermProvider>
);

export default MoviesShowsFieldWithContext;
