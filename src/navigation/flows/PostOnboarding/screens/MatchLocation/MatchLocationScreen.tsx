import {
  SaveMatchCityPayload,
  SaveMatchCityPayloadRaw,
} from '@api/v2/users/search/types';
import {
  BackWithShaftIcon,
  BottomSheet,
  BottomSheetRef,
  Divider,
  EditIcon,
  FlightIcon,
  OutlinedText,
  PrimaryButton,
  ScreenFrame,
  SearchBarRef,
  Show,
  StyledText,
  TopNavIconButton,
} from '@components';
import FastImage from '@d11/react-native-fast-image';
import { borderRadii, colors, dimensions } from '@foundation';
import { WINDOW_WIDTH } from '@gorhom/bottom-sheet';
import {
  useFetchAvailableItems,
  useSaveMatchCityMutation,
  useUserDetailsQuery,
} from '@hooks';
import { EventEnum } from '@managers';
import { useLogMatchLocationEvent } from '@utils/analytics/logMatchLocationEvent';
import { convertKeysToCamel, formatExpiryDate } from '@utils/utility';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FlatList, Pressable, View } from 'react-native';
import { EventRegister } from 'react-native-event-listeners';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChangeLocationSheet } from './components';
import styles from './styles';
import { Props } from './types';

const MatchLocationScreen = ({ navigation, route }: Props) => {
  const { data: userData } = useUserDetailsQuery();
  const { source } = route.params ?? {};

  const logMatchLocationEvent = useLogMatchLocationEvent();
  const { refetch: refetchUserDetails } = useUserDetailsQuery();
  const [selectedLocation, setSelectedLocation] =
    useState<SaveMatchCityPayload | null>(
      source === 'OtherTGLocationsScreen'
        ? {
            matchCity: userData?.matchCity ?? '',
            matchLocationLat: userData?.matchLocationLat ?? 0,
            matchLocationLon: userData?.matchLocationLon ?? 0,
          }
        : null
    );
  const { mutateAsync: saveMatchCityMutation, isLoading } =
    useSaveMatchCityMutation({
      onSuccess: async () => {
        const prevMatchCity = userData?.matchCity;
        await refetchUserDetails();
        if (selectedLocation?.matchCity == prevMatchCity) {
          EventRegister.emit('SHOW_MATCH_LOACATION_CHANGED', {
            message: 'Continue see matches from ',
            matchCity: prevMatchCity,
            source: 'MatchLocationScreen',
          });
        } else {
          EventRegister.emit('SHOW_MATCH_LOACATION_CHANGED', {
            source: 'MatchLocationScreen',
          });
        }
        setTimeout(() => {
          // If coming from AI Search, go back to AI Search screen
          // Otherwise, go to the top of the stack (home screen)
          if (source === 'AI Search') {
            navigation.goBack();
          } else {
            navigation.popToTop();
          }
        }, 500);
      },
    });
  const { top, bottom } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingTop: Math.max(dimensions[12], top),
    paddingBottom: bottom,
  };

  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const onSaveHomeTown = (location: SaveMatchCityPayloadRaw) => {
    setSelectedLocation(convertKeysToCamel(location) as SaveMatchCityPayload);
    setTimeout(() => {
      bottomSheetRef.current?.dismiss();
    }, 200);
  };
  const { data: availableItems } = useFetchAvailableItems();
  const onPressUseTravelPass = useCallback(() => {
    bottomSheetRef.current?.present();
    logMatchLocationEvent(EventEnum.MatchLocationIntroScreen, 'CTA Clicked', {
      source,
    });
  }, [logMatchLocationEvent, source]);
  const { data } = useUserDetailsQuery();
  const profileImage =
    (data && data.userMedia.length > 0 ? data.userMedia[0].photoUrl : '') ?? '';
  const ref = useRef<SearchBarRef>(null);

  useEffect(() => {
    setTimeout(() => {
      ref.current?.focus();
    }, 200);
  }, []);

  const pointers = [
    'Start swiping memes to see users from your new location.',
    'Old likes in your Schmoozed you tab will not disappear after changing location.',
  ];

  const renderItem = useCallback(({ item }) => {
    return (
      <View
        style={{ flexDirection: 'row', justifyContent: 'flex-start', gap: 4 }}
      >
        <View style={{ padding: 4, alignSelf: 'center' }}>
          <StyledText
            style={{ color: colors.typography.onyx, bottom: 8, flexShrink: 1 }}
            variant="b1-m"
          >
            {'•'}
          </StyledText>
        </View>
        <StyledText
          variant="b1-m"
          style={{
            color: colors.typography.onyx,
            flexShrink: 1,
            flexGrow: 0,
            maxWidth: WINDOW_WIDTH * 0.75,
          }}
        >
          {item}
        </StyledText>
      </View>
    );
  }, []);
  useEffect(() => {
    logMatchLocationEvent(EventEnum.MatchLocationIntroScreen, 'Appeared', {
      source,
    });
  }, [logMatchLocationEvent, selectedLocation, source]);
  useEffect(() => {
    if (selectedLocation) {
      logMatchLocationEvent(
        EventEnum.MatchLocationConfirmationScreen,
        'Appeared',
        {
          source,
        }
      );
    }
  }, [logMatchLocationEvent, selectedLocation, source]);
  const bottomSheetRef = useRef<BottomSheetRef>(null);

  // Check if user has a valid travel pass (either not expired or available)
  const expiresAt = availableItems?.itemsExpireAt?.travelPass;
  const available = availableItems?.itemsAvailable?.travelPass ?? 0;
  const isHaveTravelPass = expiresAt ? expiresAt > Date.now() : available > 0;

  return (
    <ScreenFrame>
      <View style={[styles.wrapper, wrapperStyle]}>
        <View style={styles.headerRow}>
          <TopNavIconButton
            icon={<BackWithShaftIcon size={dimensions[5]} />}
            size="md"
            onPress={navigateToPrevScreen}
          />
          <View style={{ flex: 1 }}>
            <OutlinedText variant="h2-pro">Match location</OutlinedText>
          </View>
        </View>
        <Show
          when={!selectedLocation}
          fallback={
            <View style={styles.travelPassinfoWrap}>
              <View
                style={{
                  backgroundColor: colors.primary.blueShadesBlue_10,
                  padding: 12,
                  alignSelf: 'center',
                  borderRadius: borderRadii.full,
                }}
              >
                <FastImage
                  resizeMode="contain"
                  source={require('@images/common/match-location.webp')}
                  style={styles.matchLocation}
                />
              </View>
              <View style={{ gap: 8 }}>
                <StyledText
                  variant="h2"
                  style={{
                    color: colors.primary.yaleBlue,
                    textAlign: 'center',
                  }}
                >
                  {selectedLocation?.matchCity}
                </StyledText>
                <StyledText style={{ textAlign: 'center' }}>
                  You’ll match from this city
                </StyledText>
                {!!availableItems?.itemsExpireAt?.travelPass &&
                  availableItems?.itemsExpireAt?.travelPass > 0 && (
                    <View
                      style={{
                        paddingHorizontal: 12,
                        borderWidth: 0.8,
                        borderColor: colors.greenShades.greenDull2,
                        borderRadius: borderRadii.md,
                        backgroundColor: colors.greenShades.gShadesGreen_9,
                        alignSelf: 'center',
                        marginTop: dimensions[2],
                        paddingVertical: dimensions[1],
                      }}
                    >
                      <StyledText
                        style={{ color: colors.greenShades.gShadesGreen_3 }}
                        variant="b2-m"
                      >
                        {formatExpiryDate(
                          availableItems?.itemsExpireAt?.travelPass ?? 0
                        )}
                      </StyledText>
                    </View>
                  )}
              </View>
              <Divider color={colors.divider.dividerWhiteDiv} />
              <View style={{ alignItems: 'center', gap: 12 }}>
                <StyledText variant="h4">After you update</StyledText>
                <FlatList
                  contentContainerStyle={{ gap: 8 }}
                  data={pointers}
                  renderItem={renderItem}
                />
              </View>
            </View>
          }
        >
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
              <StyledText variant="h2">{data?.matchCity}</StyledText>
              <StyledText style={{ color: colors.typography.onyx }}>
                Your current match location
              </StyledText>
            </View>
          </View>
          <TravelPass onPressUseTravelPass={onPressUseTravelPass} />
        </Show>
      </View>
      <BottomSheet
        ref={bottomSheetRef}
        name="HometownSheet"
        snapPoints={['90%']}
      >
        <ChangeLocationSheet onPress={onSaveHomeTown} />
      </BottomSheet>
      {!!selectedLocation && (
        <View
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            padding: dimensions[4],
            backgroundColor: colors.common.white,
          }}
        >
          <Pressable
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              marginBottom: dimensions[4],
            }}
            onPress={() => {
              logMatchLocationEvent(
                EventEnum.MatchLocationConfirmationScreen,
                'CTA Clicked',
                {
                  source,
                  cta_type: 'edit_location',
                }
              );
              onPressUseTravelPass();
            }}
          >
            <EditIcon size={dimensions[3]} />
            <StyledText
              style={{ color: colors.primary.yaleBlue }}
              variant="b1-m"
            >
              Edit location
            </StyledText>
          </Pressable>
          <PrimaryButton
            icon={<FlightIcon color={colors.common.white} size={16} />}
            isLoading={isLoading}
            label="Confirm location"
            size="xl"
            onPress={() => {
              logMatchLocationEvent(
                EventEnum.MatchLocationConfirmationScreen,
                'CTA Clicked',
                {
                  source,
                  cta_type: 'confirm_location',
                }
              );

              logMatchLocationEvent(
                EventEnum.MatchLocationConfirmationScreen,
                'CTA Clicked',
                {
                  source,
                  cta_type: 'confirm_location',
                }
              );
              if (!isHaveTravelPass) {
                navigation.navigate('Monetization', {
                  screen: 'TravelPassScreen',
                  params: {
                    groupType: 'TRAVEL_PASS',
                    source: 'Match Location Screen',
                  },
                });
                return;
              }
              saveMatchCityMutation({
                match_city: selectedLocation.matchCity,
                match_location_lat: selectedLocation.matchLocationLat,
                match_location_lon: selectedLocation.matchLocationLon,
              });
            }}
          />
          <View style={{ height: bottom }} />
        </View>
      )}
    </ScreenFrame>
  );
};

const TravelPass = React.memo(
  ({ onPressUseTravelPass }: { onPressUseTravelPass: () => void }) => {
    const { data: availableItems } = useFetchAvailableItems();
    const { data: userData } = useUserDetailsQuery();

    // Check if user has a valid travel pass (either not expired or available)
    const expiresAt = availableItems?.itemsExpireAt?.travelPass;
    const available = availableItems?.itemsAvailable?.travelPass ?? 0;
    const isHaveTravelPass = expiresAt ? expiresAt > Date.now() : available > 0;

    const topTagTitle = isHaveTravelPass
      ? formatExpiryDate(availableItems?.itemsExpireAt?.travelPass ?? 0)
      : 'TRAVEL WITH SCHMOOZE';

    const buttonTitle = !isHaveTravelPass
      ? 'Use Travel pass'
      : 'Change location';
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
          <Pressable onPress={onPressUseTravelPass}>
            <FastImage
              resizeMode="contain"
              source={require('@assets/images/match-location/travel-pass.webp')}
              style={styles.travelPassImage}
            />
          </Pressable>
          <View style={styles.travelPassTextWrap}>
            <StyledText
              variant={!isHaveTravelPass ? 'b1' : 'b-ultra'}
              style={{
                color: colors.background.tidalGreen,
                letterSpacing: !isHaveTravelPass ? 2 : undefined,
              }}
            >
              {!isHaveTravelPass
                ? 'INTRODUCING TRAVEL PASS'
                : userData?.city === userData?.matchCity
                ? 'Travel Pass still active'
                : 'Travel Pass activated'}
            </StyledText>
            <StyledText style={{ color: colors.common.white, flexShrink: 1 }}>
              {!isHaveTravelPass
                ? 'Change location to discover matches beyond your city'
                : userData?.city === userData?.matchCity
                ? 'You’re in the same city as your Travel pass location. We will match you using your current location.'
                : 'You can change your match location anytime'}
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
              {topTagTitle}
            </StyledText>
          </View>
        </View>
      </View>
    );
  }
);

export default MatchLocationScreen;
