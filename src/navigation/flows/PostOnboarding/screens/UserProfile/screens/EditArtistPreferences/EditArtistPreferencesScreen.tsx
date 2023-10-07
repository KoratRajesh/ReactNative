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
import { ArtistPreferenceForm } from '@navigation/flows/PostOnboarding/components/ArtistPreferenceForm';
import { useRef, useState } from 'react';
import { ArtistPreferenceRef } from '@navigation/flows/PostOnboarding/components/ArtistPreferenceForm/types';
import { AnalyticsManager, EventEnum } from '@managers';
import SearchTermProvider from '@navigation/flows/Onboarding/screens/ArtistPreferences/providers/SearchTermValueContext';
import type { Props } from './types';

const EditArtistPreferences = ({ navigation }: Props) => {
  const [loading, setLoading] = useState(false);
  const artistRef = useRef<ArtistPreferenceRef>(null);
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

  const onPressContinue = () => {
    setLoading(true);
    artistRef.current?.onSubmit();
    const items = artistRef.current?.getMusicItems();
    if (items) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.EditProfilePlaylist,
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
            <OutlinedText variant="h2-pro">Add Artists</OutlinedText>
          </View>
        </View>
        <ArtistPreferenceForm
          ref={artistRef}
          flow="edit-profile"
          handleCountChange={(n) => {
            console.log({ n });
          }}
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

const ArtistScreenWithContext = (props: Props) => {
  return (
    <SearchTermProvider>
      <EditArtistPreferences {...props} />
    </SearchTermProvider>
  );
};

export default ArtistScreenWithContext;
