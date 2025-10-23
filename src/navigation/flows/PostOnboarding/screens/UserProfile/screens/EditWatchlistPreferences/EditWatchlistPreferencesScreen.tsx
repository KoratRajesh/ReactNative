import {
  BackWithShaftIcon,
  BaseButton,
  OutlinedText,
  ScreenFrame,
  TopNavIconButton,
} from '@components';
import { dimensions } from '@foundation';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import styles from './styles';
import { useRef, useState } from 'react';
import { WatchlistPreferenceRef } from '@navigation/flows/PostOnboarding/components/WatchlistPreferencesForm/types';
import WatchlistPreferencesForm from '@navigation/flows/PostOnboarding/components/WatchlistPreferencesForm';
import SearchTermProvider from '@navigation/flows/Onboarding/screens/ArtistPreferences/providers/SearchTermValueContext';
import type { Props } from './types';

const EditWatchlistPreferencesScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(false);
  const watchlistRef = useRef<WatchlistPreferenceRef>(null);
  const { top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingTop: Math.max(top, dimensions[12]),
  };

  const navigateToPreviousScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const onUploadSuccess = () => {
    navigateToPreviousScreen();
    setLoading(false);
  };

  const handleCountChange = (mapSize: number) => {
    console.log({ mapSize });
  };

  const onPressContinue = () => {
    setLoading(true);
    watchlistRef.current?.onSubmit();
  };

  return (
    <ScreenFrame>
      <View style={[styles.wrapper, wrapperStyle]}>
        <View style={styles.headerWrapper}>
          <View style={styles.titleWrapper}>
            <TopNavIconButton
              icon={<BackWithShaftIcon size={dimensions[5]} />}
              size="md"
              hitSlop={{
                top: dimensions[2],
                bottom: dimensions[2],
                left: dimensions[2],
                right: dimensions[2],
              }}
              onPress={navigateToPreviousScreen}
            />
            <OutlinedText variant="h2-pro">Add movies/shows</OutlinedText>
          </View>
        </View>
        <WatchlistPreferencesForm
          ref={watchlistRef}
          flow="edit-profile"
          handleCountChange={handleCountChange}
          onSuccess={onUploadSuccess}
        />
      </View>
      <View style={styles.buttonWrapper}>
        <BaseButton
          isDisabled={loading}
          isLoading={loading}
          label="Save"
          onPress={onPressContinue}
        />
      </View>
    </ScreenFrame>
  );
};

const EditWatchWithContext = (props: Props) => (
  <SearchTermProvider>
    <EditWatchlistPreferencesScreen {...props} />
  </SearchTermProvider>
);

export default EditWatchWithContext;
