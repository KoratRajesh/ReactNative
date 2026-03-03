import { StyleSheet, View } from 'react-native';
import { dimensions } from '@foundation';
import FieldHeader from './FieldHeader';
import ArtistPreferenceForm from '@navigation/flows/PostOnboarding/components/ArtistPreferenceForm/ArtistPreferenceForm';
import { useRef, useState } from 'react';
import { ArtistPreferenceRef } from '@navigation/flows/PostOnboarding/components/ArtistPreferenceForm/types';
import SearchTermProvider from '@navigation/flows/Onboarding/screens/ArtistPreferences/providers/SearchTermValueContext';
import Constants from 'expo-constants';

const ITEMS_MAX_COUNT: number =
  Constants.expoConfig?.extra?.userPlaylistMaxCount;

const PlaylistField = () => {
  const artistRef = useRef<ArtistPreferenceRef>(null);
  const [count, setCount] = useState(0);

  const onUploadSuccess = () => {};

  const handleCountChange = (n: number) => {
    setCount(n);
  };

  return (
    <View style={styles.wrap}>
      <FieldHeader
        field="playlist"
        subTitle={`${count} of ${ITEMS_MAX_COUNT} added to your profile`}
      />
      <ArtistPreferenceForm
        ref={artistRef}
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

const PlaylistFieldWithContext = () => (
  <SearchTermProvider>
    <PlaylistField />
  </SearchTermProvider>
);

export default PlaylistFieldWithContext;
