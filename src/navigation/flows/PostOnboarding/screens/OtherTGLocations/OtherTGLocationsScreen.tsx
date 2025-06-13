import FastImage from '@d11/react-native-fast-image';
import { View } from 'react-native';
import {
  BaseButton,
  InfoIcon,
  ScreenFrame,
  Show,
  StyledText,
} from '@components';
import { colors } from '@foundation';
import styles from './styles';
import type { Props } from './types';
import { useEffect } from 'react';
import { AnalyticsManager, EventEnum } from '@managers';

const OtherTGLocationsScreen = ({ navigation, route }: Props) => {
  // const [isLoading, setIsLoading] = useState(false);
  // const { mutate } = useMatchLocationMutation({
  //   onSuccess: () => {
  //     setIsLoading(false);
  //     onPressSubmit();
  //   },
  // });
  const onPressSubmit = () => {
    AnalyticsManager.logEvent({
      eventName: 'Get me in',
      eventType: EventEnum.LocationOtherCityScreen,
    });
    navigation.replace('Home', { screen: 'MemeSwipe' });
  };
  // const onPressLocation = useCallback(() => {
  //   setIsLoading(true);
  //   const lat = primitiveStorage.getNumber(UserInfoStorageKeys.LocationLat);
  //   const lon = primitiveStorage.getNumber(UserInfoStorageKeys.LocationLon);
  //   if (!lat || !lon) {
  //     return;
  //   }
  //   mutate({
  //     payload: {
  //       location_lat: lat,
  //       location_lon: lon,
  //     },
  //   });
  // }, [mutate]);

  useEffect(() => {
    AnalyticsManager.logEvent({
      eventName: 'Appeared',
      eventType: EventEnum.LocationOtherCityScreen,
    });
  }, []);

  return (
    <ScreenFrame>
      <View style={styles.wrapper}>
        <FastImage
          resizeMode="contain"
          source={require('@images/location-permission-screen/location-gps.webp')}
          style={styles.locationIcon}
        />
        <StyledText style={styles.infoText} variant="h2">
          You will see people from{'\n'}
          <StyledText style={styles.highlightInfoText} variant="h2">
            {route.params.userRegion.currentCity}
          </StyledText>
        </StyledText>
      </View>
      <View style={styles.bottomWrapper}>
        <Show when={route.params.locationPromptMeta.header.length > 0}>
          <View style={styles.bottomInfo}>
            <StyledText style={styles.bottomInfoText} variant="b2-m">
              {route.params.locationPromptMeta.header}
            </StyledText>
            <View style={styles.infoIcon}>
              <InfoIcon color={colors.typography.onyx} size={16} />
            </View>
          </View>
        </Show>
        <View style={styles.buttonWrapper}>
          <BaseButton
            // isLoading={isLoading}
            label="Continue"
            onPress={onPressSubmit}
          />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default OtherTGLocationsScreen;
