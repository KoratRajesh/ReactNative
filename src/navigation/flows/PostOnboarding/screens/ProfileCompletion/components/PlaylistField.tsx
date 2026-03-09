import { Keyboard, StyleSheet, View } from 'react-native';
import { dimensions } from '@foundation';
import FieldHeader from './FieldHeader';
import ArtistPreferenceForm from '@navigation/flows/PostOnboarding/components/ArtistPreferenceForm/ArtistPreferenceForm';
import { useEffect, useRef, useState } from 'react';
import {
  ArtistItem,
  ArtistPreferenceRef,
} from '@navigation/flows/PostOnboarding/components/ArtistPreferenceForm/types';
import SearchTermProvider from '@navigation/flows/Onboarding/screens/ArtistPreferences/providers/SearchTermValueContext';
import Constants from 'expo-constants';
import { RenderedComponentProps } from '../types';

const ITEMS_MAX_COUNT: number =
  Constants.expoConfig?.extra?.userPlaylistMaxCount;

const PlaylistField = ({
  onValueChange,
  onSearchFocus,
}: RenderedComponentProps) => {
  const artistRef = useRef<ArtistPreferenceRef>(null);
  const [count, setCount] = useState(0);

  useEffect(() => {
    const sub = Keyboard.addListener('keyboardDidShow', () => {
      onSearchFocus?.();
    });
    return () => sub.remove();
  }, [onSearchFocus]);

  const onUploadSuccess = () => {};

  const handleCountChange = (n: number, items: Map<string, ArtistItem>) => {
    setCount(n);
    if (items) {
      const itemsArray = Array.from(items.values());
      onValueChange(
        n > 0,
        {
          artists: {
            externalIds: itemsArray.map((item) => item.externalId),
            externalSource: itemsArray[0]?.externalSource,
          },
        },
        { artists: itemsArray }
      );
    }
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

const PlaylistFieldWithContext = (props: RenderedComponentProps) => (
  <SearchTermProvider>
    <PlaylistField {...props} />
  </SearchTermProvider>
);

export default PlaylistFieldWithContext;
