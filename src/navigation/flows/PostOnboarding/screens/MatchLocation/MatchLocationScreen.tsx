import {
  BackWithShaftIcon,
  BottomSheet,
  BottomSheetRef,
  Divider,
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
import { useFetchAvailableItems, useUserDetailsQuery } from '@hooks';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef } from 'react';
import { FlatList, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChangeLocationSheet } from './components';
import styles from './styles';
import { Props } from './types';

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

  const onSaveHomeTown = (label: string) => {
    console.log(label);
    onPressUseTravelPass();
  };
  const onPressUseTravelPass = () => {
    // bottomSheetRef.current?.present();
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
  const isHaveTravelPass = false;
  const pointers = [
    'Start swiping memes to see users from your new location.',
    'Old likes in your Schmoozed you tab will not disappear after changing location.',
  ];

  const renderItem = ({ item }) => {
    return (
      <View
        style={{ flexDirection: 'row', justifyContent: 'flex-start', gap: 4 }}
      >
        <View style={{ padding: 4 }}>
          <StyledText
            style={{ color: colors.typography.onyx, bottom: 8 }}
            variant="h3"
          >
            {'•'}
          </StyledText>
        </View>
        <StyledText style={{ color: colors.typography.onyx }} variant="b2-m">
          {item}
        </StyledText>
      </View>
    );
  };
  const bottomSheetRef = useRef<BottomSheetRef>(null);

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
        <Show
          when={!isHaveTravelPass}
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
                  Morbi, GJ, IN
                </StyledText>
                <StyledText style={{ textAlign: 'center' }}>
                  You’ll match from this city
                </StyledText>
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
              <StyledText variant="h2">Banglore, KA, IN</StyledText>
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
    </ScreenFrame>
  );
};

const TravelPass = ({
  onPressUseTravelPass,
}: {
  onPressUseTravelPass: () => void;
}) => {
  const { data: availableItems } = useFetchAvailableItems();
  const isHaveTravelPass =
    availableItems?.itemsAvailable?.travelPass &&
    availableItems?.itemsAvailable?.travelPass > 0;
  const topTagTitle = isHaveTravelPass
    ? 'Expires on 3 Dec, 03:00 AM'
    : 'TRAVEL WITH SCHMOOZE';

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
        <Pressable onPress={onPressUseTravelPass}>
          <FastImage
            resizeMode="contain"
            source={require('@assets/images/match-location/travel-pass.webp')}
            style={styles.travelPassImage}
          />
        </Pressable>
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
            {topTagTitle}
          </StyledText>
        </View>
      </View>
    </View>
  );
};

export default MatchLocationScreen;
