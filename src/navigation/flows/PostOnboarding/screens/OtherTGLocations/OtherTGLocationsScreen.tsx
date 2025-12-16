import {
  ArrowIcon,
  FlightIcon,
  PrimaryButton,
  ScreenFrame,
  StyledText,
} from '@components';
import FastImage from '@d11/react-native-fast-image';
import { borderRadii, colors, dimensions } from '@foundation';
import {
  useFetchAvailableItems,
  useSaveMatchCityMutation,
  useUserDetailsQuery,
} from '@hooks';
import { AnalyticsManager, EventEnum, LocationManager } from '@managers';
import { formatExpiryDate } from '@utils/utility';
import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { EventRegister } from 'react-native-event-listeners';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Props } from './types';

const OtherTGLocationsScreen = ({ navigation, route }: Props) => {
  const { data, refetch: refetchUserData } = useUserDetailsQuery({
    enabled: false,
  });
  const { mutateAsync: updateLocation } = useSaveMatchCityMutation({
    onSuccess: async () => {
      const { data } = await refetchUserData();
      EventRegister.emit('SHOW_MATCH_LOACATION_CHANGED', {
        message: 'Your current match location is ',
        matchCity: data?.matchCity,
      });
    },
  });
  const profileImage =
    (data && data.userMedia.length > 0 ? data.userMedia[0].photoUrl : '') ?? '';
  useEffect(() => {
    AnalyticsManager.logEvent({
      eventName: 'Appeared',
      eventType: EventEnum.LocationOtherCityScreen,
    });
  }, []);
  const { data: availableItems } = useFetchAvailableItems();
  const isHaveTravelPass =
    availableItems?.itemsExpireAt?.travelPass &&
    availableItems?.itemsExpireAt?.travelPass > 0;

  const topTagTitle = isHaveTravelPass
    ? (
        formatExpiryDate(availableItems?.itemsExpireAt?.travelPass ?? 0) || ''
      ).replace('Expires on', 'Valid till')
    : 'TRAVEL WITH SCHMOOZE';

  const buttonTitle = isHaveTravelPass
    ? 'Yes, use Travel pass'
    : 'Change location';
  const onPressUseTravelPass = useCallback(() => {
    navigation.replace('MatchLocation', {
      source: 'OtherTGLocationsScreen',
    });
  }, [navigation]);
  const { top } = useSafeAreaInsets();
  const onPressSeeProfiles = useCallback(async () => {
    AnalyticsManager.logEvent({
      eventName: 'Get me in',
      eventType: EventEnum.LocationOtherCityScreen,
    });
    const { latitude, longitude } = await LocationManager.getCoordinates();
    updateLocation({
      match_city: route.params.userRegion?.currentCity,
      match_location_lat: latitude,
      match_location_lon: longitude,
    });
    navigation.popToTop();
    // const updatedData = await queryClient.fetchQuery({
    //   queryKey: QueryKeyGenerator.SelfUser(),
    //   queryFn: async () => {
    //     const { getUserProfile } = await import('@api');
    //     if (!authToken) {
    //       throw new Error('User not authenticated!');
    //     }
    //     return await getUserProfile({ authToken });
    //   },
    // });
  }, [navigation, route.params.userRegion?.currentCity, updateLocation]);

  return (
    <ScreenFrame>
      <View
        style={[
          _styles.travelPassWrap,
          { paddingTop: Math.max(top, dimensions[12]) },
        ]}
      >
        <View style={_styles.infoWrap}>
          <View>
            <FastImage
              resizeMode="contain"
              source={require('@assets/images/match-location/match-location.webp')}
              style={_styles.matchLocationImage}
            />
            <FastImage
              resizeMode="cover"
              source={{ uri: profileImage }}
              style={_styles.profileImage}
            />
          </View>
          <View style={_styles.infoTextWrap}>
            <StyledText style={{ color: colors.typography.onyx }} variant="h2">
              {`You're now in `}
              <StyledText
                style={{ color: colors.primary.yaleBlue }}
                variant="h2"
              >
                {route.params?.userRegion?.currentCity || ''}
              </StyledText>
            </StyledText>

            <StyledText
              style={{ color: colors.typography.onyx }}
              variant="b1-m"
            >
              {`Want to match with people from ${
                route.params?.userRegion?.currentCity || ''
              }`}
            </StyledText>
          </View>
          <Pressable
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: dimensions[2],
              borderWidth: 1,
              borderColor: colors.primary.yaleBlue,
              borderRadius: borderRadii.lg,
              paddingVertical: dimensions[2],
              paddingHorizontal: dimensions[4],
              backgroundColor: colors.background.white,
            }}
            onPress={onPressSeeProfiles}
          >
            <StyledText
              style={{ color: colors.primary.yaleBlue }}
              variant="b1-m"
            >
              See profiles
            </StyledText>
            <ArrowIcon color={colors.primary.yaleBlue} />
          </Pressable>
        </View>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: dimensions[2],
            marginVertical: dimensions[6],
            flex: 1,
          }}
        >
          <View
            style={{
              height: 1,
              backgroundColor: colors.divider.dividerBlueDiv,
              flex: 1,
            }}
          />
          <StyledText style={{ color: colors.typography.onyx }} variant="c1-m">
            OR
          </StyledText>
          <View
            style={{
              height: 1,
              backgroundColor: colors.divider.dividerBlueDiv,
              flex: 1,
            }}
          />
        </View>

        <View style={_styles.travelPassContentWrap}>
          <LinearGradient
            colors={['#084E5B', '#0D1B1C']}
            style={_styles.bgGradient}
          />
          <FastImage
            resizeMode="contain"
            source={require('@assets/images/match-location/travel-with-schmooze.webp')}
            style={_styles.travelPassHeaderImage}
          />
          <Pressable onPress={onPressUseTravelPass}>
            <FastImage
              resizeMode="contain"
              source={require('@assets/images/match-location/travel-pass.webp')}
              style={_styles.travelPassImage}
            />
            {!!isHaveTravelPass && (
              <View
                style={{
                  marginTop: dimensions[4],
                  paddingVertical: dimensions[1],
                  backgroundColor: colors.common.white_17,
                  paddingHorizontal: dimensions[2],
                  borderRadius: borderRadii.md,
                }}
              >
                <StyledText
                  style={{ color: colors.common.white }}
                  variant="c1-m"
                >
                  {topTagTitle}
                </StyledText>
              </View>
            )}
          </Pressable>
          <View style={_styles.travelPassTextWrap}>
            {/* <StyledText
              variant={!isHaveTravelPass ? 'b1' : 'b-ultra'}
              style={{
                color: colors.background.tidalGreen,
                letterSpacing: !isHaveTravelPass ? 2 : undefined,
              }}
            >
              {!isHaveTravelPass
                ? 'INTRODUCING TRAVEL PASS'
                : 'Travel Pass activated'}
            </StyledText> */}

            <StyledText style={{ color: colors.common.white }}>
              {!isHaveTravelPass
                ? 'Want to match with people from your previous location - '
                : 'Or continue seeing matches from '}
              <StyledText style={{ color: colors.background.tidalGreen }}>
                {data?.matchCity}
              </StyledText>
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
        <View style={_styles.travelPassHeaderWrap}>
          <LinearGradient
            colors={['#E1F5A2', '#8DCFA3']}
            style={_styles.bgGradient}
          />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default OtherTGLocationsScreen;
const _styles = StyleSheet.create({
  bgGradient: StyleSheet.absoluteFillObject,
  infoTextWrap: { alignItems: 'center', gap: dimensions[2] },
  infoWrap: {
    alignItems: 'center',
    gap: dimensions[5],
    height: '49%',
    justifyContent: 'center',
    paddingTop: dimensions[11],
  },
  matchLocationImage: {
    aspectRatio: 0.72,
    height: 112,
  },
  profileImage: {
    alignSelf: 'center',
    aspectRatio: 1,
    borderRadius: borderRadii.full,
    height: 42,
    position: 'absolute',
    top: 8,
  },
  travelPassContentWrap: {
    alignItems: 'flex-start',
    borderRadius: borderRadii.lg,
    gap: dimensions[6],
    overflow: 'hidden',
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[6],
  },
  travelPassHeaderImage: {
    aspectRatio: 1,
    height: 120,
    opacity: 0.5,
    position: 'absolute',
    right: -24,
    top: -24,
    transform: [{ rotate: '10deg' }],
  },
  travelPassHeaderWrap: {
    alignSelf: 'center',
    borderRadius: borderRadii.full,
    height: 24,
    overflow: 'hidden',
    padding: 1,
    position: 'absolute',
    top: -12,
  },
  travelPassImage: {
    height: 58,
    width: 86,
  },
  travelPassTextWrap: { gap: dimensions[2] },
  travelPassWrap: {
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[12],
  },
});
