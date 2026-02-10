import { View } from 'react-native';
import {
  ArrowDivider,
  CircularTimer,
  ScreenFrame,
  StyledText,
} from '@components';
import { dimensions, INTERESTS_ICON_MAP } from '@foundation';
import { useEffect, useState } from 'react';
import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Props } from './types';
import { useInterventionQueue, useUserDetailsQuery } from '@hooks';

const TIMER_SECONDS = 5;

const daysInfoBgColors = [
  '#000000',
  '#000000',
  '#050C10',
  '#062437',
  '#050B0E',
  '#000000',
  '#000000',
] as const;

const button1BgColors = ['#D6DEFF', '#728ADB'] as const;
// const button2BgColors = ['#D6DEFF', '#AC86E9'] as const;

const PremiumNudgeScreen = ({ navigation, route }: Props) => {
  const source = route.params.source;
  console.log('source', source);
  const premiumIconUrl =
    'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/purchase-assets/pro.png';

  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top ?? 0, dimensions[14]) };

  const { data: userDetais } = useUserDetailsQuery();
  const userPhotoUrl = userDetais?.userMedia?.[0]?.photoUrl ?? '';
  const firstName = userDetais?.firstName ?? '';
  const userName = `Hi ${firstName}!`;
  const totalPremiumDays = '6 DAYS INTO PREMIUM';

  const { processNextIntervention } = useInterventionQueue();
  const [isCloseEnable, setIsCloseEnable] = useState(false);

  const onClose = () => {
    navigation.goBack();
  };

  const onTimeout = () => {
    setIsCloseEnable(true);
  };

  useEffect(() => {
    const navListener = navigation.addListener('beforeRemove', (e) => {
      processNextIntervention();
      if (!isCloseEnable) {
        e.preventDefault();
      }
    });

    return navListener;
  }, [isCloseEnable, navigation, processNextIntervention]);

  // const firstTimeRef = useRef(true);
  // useEffect(() => {
  //   if (firstTimeRef.current) {
  //     AnalyticsManager.logEvent({
  //       eventType: EventEnum.PremiumOfferScreen,
  //       eventName: 'Screen Opened',
  //       properties: {},
  //     });
  //     firstTimeRef.current = false;
  //   }
  // }, []);

  return (
    <ScreenFrame screenName="PremiumNudgeScreen">
      <View style={styles.wrapper}>
        <LinearGradient
          colors={['#000000', '#000000', '#051114', '#061C22', '#072027']}
          locations={[0, 0.56, 0.62, 0.84, 1]}
          style={styles.bgOverlay}
        />
        <View style={[styles.headerWrap, wrapperStyle]}>
          <View style={styles.timerWrap}>
            <CircularTimer
              crossStrokeWidth={1.2}
              seconds={TIMER_SECONDS}
              onClose={onClose}
              onTimeout={onTimeout}
            />
          </View>
        </View>
        <View style={styles.insideWrap}>
          <View style={styles.topWrap}>
            <FastImage
              resizeMode="cover"
              source={require('@images/monetization/header-mountain.webp')}
              style={styles.image}
            />
            <View style={styles.userPhotoWrap}>
              <FastImage
                source={{ uri: userPhotoUrl }}
                style={styles.userPhoto}
              />
              <StyledText style={styles.whiteText} variant="h1">
                {userName}
              </StyledText>
            </View>
          </View>
          <View style={styles.infoWrap}>
            <View style={styles.infoViewWrap}>
              <LinearGradient
                colors={['#000000', '#0B2E45', '#104363']}
                style={styles.borderGradient}
              />
              <View style={styles.infoView}>
                <View style={styles.daysInfoWrap}>
                  <LinearGradient
                    colors={daysInfoBgColors}
                    end={{ x: 1, y: 0 }}
                    locations={[0, 0.04, 0.25, 0.5, 0.75, 0.96, 1]}
                    start={{ x: 0, y: 0 }}
                    style={styles.bgOverlay}
                  />
                  <StyledText style={styles.daysInfoText} variant="c1-m">
                    {totalPremiumDays}
                  </StyledText>
                </View>
                <StyledText style={styles.sinceText} variant="b1">
                  {/* Since you become premium member */}
                  Matching was just easier back then. Under premium you got
                </StyledText>
                <View style={styles.matchesInfoWrap}>
                  <View>
                    <StyledText style={styles.green9Text} variant="h2">
                      5 Matches
                    </StyledText>
                    <StyledText style={styles.grayText} variant="b2-m">
                      {/* In 6 days */}
                      From boost, supervibe, Travel pass
                    </StyledText>
                  </View>
                  <ArrowDivider width={172} />
                  <View>
                    <StyledText style={styles.greenText} variant="h2">
                      3 Chatrooms
                    </StyledText>
                    <StyledText style={styles.grayText} variant="b2-m">
                      you really vibed
                    </StyledText>
                  </View>
                </View>
              </View>
            </View>
            <FastImage
              source={{ uri: INTERESTS_ICON_MAP.excitedDoge }}
              style={styles.exicitedDoge}
            />
          </View>
        </View>
        <View style={styles.bottomContainer}>
          <FastImage
            resizeMode="contain"
            source={require('@images/monetization/products-row.webp')}
            style={styles.productsRow}
          />
          <StyledText style={styles.arcticBlue} variant="b-ultra">
            Unlock all premium features and boost your chances by 5x
          </StyledText>
          <View style={styles.carouselItem}>
            <LinearGradient colors={button1BgColors} style={styles.bgOverlay} />
            <FastImage
              resizeMode="contain"
              source={{ uri: premiumIconUrl }}
              style={styles.headerIcon}
            />
          </View>
        </View>
      </View>
    </ScreenFrame>
  );
};

export default PremiumNudgeScreen;
