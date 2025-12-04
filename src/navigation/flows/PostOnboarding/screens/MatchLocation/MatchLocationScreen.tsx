import {
  BackWithShaftIcon,
  FlightIcon,
  OutlinedText,
  PrimaryButton,
  ScreenFrame,
  SearchBarRef,
  StyledText,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Props } from './types';
import { View } from 'react-native';
import styles from './styles';
import { LinearGradient } from 'expo-linear-gradient';
import FastImage from '@d11/react-native-fast-image';
import { useUserDetailsQuery } from '@hooks';
import { useEffect, useRef } from 'react';

const MatchLocationScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingTop: Math.max(dimensions[12], top),
  };

  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const onPressUseTravelPass = () => {
    console.log('====>>> onPressUseTravelPass');
    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.MatchExhaustionCard,
    //   eventName: 'Change my preferences',
    // });
    // Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    navigation.navigate('Monetization', {
      screen: 'TravelPassScreen',
      params: {
        groupType: 'TRAVEL_PASS',
        source: 'Travel Pass',
      },
    });
  };
  const { data } = useUserDetailsQuery();
  const profileImage =
    (data && data.userMedia.length > 0 ? data.userMedia[0].photoUrl : '') ?? '';
  const ref = useRef<SearchBarRef>(null);

  // const onSaveHomeTown = (label: string) => {
  //   console.log(label);
  // mutateAsync({ hometown: label });
  // if (label == '') {
  //   menuSheetRef.current?.dismiss();
  // }
  // };

  // const addMediaItemAndCloseMenu = (item: string) => {
  //   ref.current?.clear();
  //   Keyboard.dismiss();
  //   onSaveHomeTown(item);
  // };
  useEffect(() => {
    setTimeout(() => {
      ref.current?.focus();
    }, 200);
  }, []);

  // const onPress = (location: string) => {
  //   console.log('====>>> onPress', location);
  //   addMediaItemAndCloseMenu(location);
  // };

  return (
    <ScreenFrame>
      <View style={[styles.wrapper, wrapperStyle]}>
        <View style={styles.headerRow}>
          <TopNavIconButton
            icon={<BackWithShaftIcon size={dimensions[5]} />}
            size="md"
            onPress={navigateToPrevScreen}
          />
          <OutlinedText variant="h2-pro">Match location</OutlinedText>
        </View>
        <View style={styles.infoWrap}>
          <View>
            <FastImage
              resizeMode="contain"
              source={require('@assets/images/match-location/match-location.webp')}
              style={styles.matchLocationImage}
            />
            <FastImage
              resizeMode="cover"
              source={{ uri: profileImage }}
              style={styles.profileImage}
            />
          </View>
          <View style={styles.infoTextWrap}>
            <StyledText variant="h2">Banglore, KA, IN</StyledText>
            <StyledText style={{ color: colors.typography.onyx }}>
              Your current match location
            </StyledText>
          </View>
        </View>
        <TravelPass onPressUseTravelPass={onPressUseTravelPass} />
      </View>
    </ScreenFrame>
  );
};

const TravelPass = ({
  onPressUseTravelPass,
}: {
  onPressUseTravelPass: () => void;
}) => {
  const isHaveTravelPass = false;
  const buttonTitle = isHaveTravelPass ? 'Use Travel pass' : 'Change location';
  return (
    <View style={styles.travelPassWrap}>
      <FastImage
        resizeMode="cover"
        source={require('@assets/images/match-location/travel-pass-star-bg.webp')}
        style={styles.bgGradient}
      />
      <View style={styles.travelPassContentWrap}>
        <LinearGradient
          colors={['#084E5B', '#0D1B1C']}
          style={styles.bgGradient}
        />
        <FastImage
          resizeMode="contain"
          source={require('@assets/images/match-location/travel-with-schmooze.webp')}
          style={styles.travelPassHeaderImage}
        />
        <FastImage
          resizeMode="contain"
          source={require('@assets/images/match-location/travel-pass.webp')}
          style={styles.travelPassImage}
        />
        <View style={styles.travelPassTextWrap}>
          <StyledText
            style={{ color: colors.background.tidalGreen }}
            variant="b-ultra"
          >
            Travel Pass activated
          </StyledText>
          <StyledText style={{ color: colors.common.white }}>
            Change location to discover matches beyond your city
          </StyledText>
        </View>
        <PrimaryButton
          borderWidth={0}
          label={buttonTitle}
          size="md"
          variant="white"
          icon={
            <View style={{ paddingRight: 4, bottom: 1 }}>
              <FlightIcon color={colors.primary.blueShadesBlue_4} />
            </View>
          }
          onPress={onPressUseTravelPass}
        />
      </View>
      <View style={styles.travelPassHeaderWrap}>
        <LinearGradient
          colors={['#E1F5A2', '#8DCFA3']}
          style={styles.bgGradient}
        />
        <View style={styles.travelPassHeader}>
          <StyledText style={styles.topTag} variant="c1-m">
            Expires on 3 Dec, 03:00 AM
          </StyledText>
        </View>
      </View>
    </View>
  );
};

export default MatchLocationScreen;
