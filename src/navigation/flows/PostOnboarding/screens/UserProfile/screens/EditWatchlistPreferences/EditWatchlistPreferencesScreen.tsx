import {
  BackWithShaftIcon,
  BaseButton,
  OutlinedText,
  ScreenFrame,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import styles from './styles';
import { useRef, useState } from 'react';
import { AnalyticsManager, EventEnum } from '@managers';
import { WatchlistPreferenceRef } from '@navigation/flows/PostOnboarding/components/WatchlistPreferencesForm/types';
import WatchlistPreferencesForm from '@navigation/flows/PostOnboarding/components/WatchlistPreferencesForm';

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
    console.log('upload success');
    navigateToPreviousScreen();
    setLoading(false);
  };

  const onPressContinue = () => {
    setLoading(true);
    watchlistRef.current?.onSubmit();
    const items = watchlistRef.current?.getWatchlistItems();
    if (items) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.EditProfileBingelist,
        eventName: 'Save Button',
        properties: {
          watchlist: Array.from(items.values())
            .map((item) => item.externalId)
            .join(','),
        },
      });
    }
  };

  return (
    <ScreenFrame>
      <View style={[styles.wrapper, wrapperStyle]}>
        <View style={styles.headerWrapper}>
          <View style={styles.titleWrapper}>
            <TopNavIconButton
              size="md"
              icon={
                <BackWithShaftIcon
                  color={colors.blueTypo}
                  size={dimensions[4.5]}
                />
              }
              onPress={navigateToPreviousScreen}
            />
            <OutlinedText variant="h2-pro">Add movies/shows</OutlinedText>
          </View>
        </View>
        <WatchlistPreferencesForm
          ref={watchlistRef}
          flow="edit-profile"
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

export default EditWatchlistPreferencesScreen;
