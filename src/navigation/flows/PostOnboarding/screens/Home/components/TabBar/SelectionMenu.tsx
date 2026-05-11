import * as Haptics from 'expo-haptics';
import { BlurView } from 'expo-blur';
import { RefObject } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import FastImage from '@d11/react-native-fast-image';
import { StyledText } from '@components';
import { BellIcon, PhoneIcon, TickIcon } from '@components/oasis/Icon';
import { MessageIcon } from '@components/oasis/Icon/OtherIcons';
import { Dimensions } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';
import { convertBase100ToHex, openNotificationSettings } from '@utils';
import {
  useAuth,
  useOracleCuratedForYouQuery,
  useOracleNotifyMeMutation,
} from '@hooks';
import AiSearch from '@components/oasis/Icon/AiSearch';
import { ClickedCuratedNotifyMe } from '../../screens/Meet/types';
import { NotificationManager } from '@managers';

const screenWidth = Dimensions.get('window').width;
const callBg = '#59FFAF3D';

interface SelectionMenuProps {
  isMenuOpen: boolean;
  isMenuRendered: boolean;
  toggleMenu: () => void;
  blurTarget?: RefObject<View | null>;
  onPressPeopleFinder: (action: 'search' | 'card') => void;
  onPressMatchMaker: (
    interview_type: 'about_me' | 'ideal_match',
    action: 'chat' | 'call' | 'profile' | 'card'
  ) => void;
  animatedOverlayStyle: object;
  animatedCardsContainerStyle: object;
  leftCardAnimatedStyle: object;
  rightCardAnimatedStyle: object;
}

const PeopleFinderCard = React.memo(
  ({
    onPressPeopleFinder,
  }: {
    onPressPeopleFinder: (action: 'search' | 'card') => void;
  }) => {
    return (
      <Pressable
        style={styles.card}
        onPress={() => onPressPeopleFinder('card')}
      >
        <StyledText style={styles.cardTitle} variant="b2">
          {'PEOPLE FINDER'}
        </StyledText>
        <View style={[styles.borderView, { alignSelf: 'stretch' }]}>
          <View style={[styles.insideCard, { alignSelf: 'stretch' }]}>
            <LinearGradient
              colors={['#093B5D', '#03253A']}
              style={styles.bgGradient}
            />
            <FastImage
              resizeMode="contain"
              source={require('@images/common/ai-search-ill.webp')}
              style={{ height: 60, width: 80 }}
            />
            <StyledText style={styles.cardDescription} variant="b2-m">
              {`Describe looks & vibes you’re into`}
            </StyledText>
            <Pressable
              style={styles.searchBarWrapper}
              onPress={() => onPressPeopleFinder('search')}
            >
              <View style={styles.searchBar} />
              <StyledText style={styles.searchText} variant="b2-m">
                Search
              </StyledText>
              <AiSearch color="rgba(255,255,255,0.5)" size={16} />
            </Pressable>
          </View>
        </View>
      </Pressable>
    );
  }
);

const MatchMakerCard = React.memo(
  ({
    onPressMatchMaker,
  }: {
    onPressMatchMaker: (
      interview_type: 'about_me' | 'ideal_match',
      action: 'chat' | 'call' | 'profile' | 'card'
    ) => void;
  }) => {
    const { data: curatedForYou } = useOracleCuratedForYouQuery({});
    const { mutateAsync: requestOracleNotifyMe } = useOracleNotifyMeMutation();
    const [isNotifyClicked, setIsNotifyClicked] = useState(
      ClickedCuratedNotifyMe.clicked
    );
    const authToken = useAuth((auth) => auth.token);

    useEffect(() => {
      if (curatedForYou?.shouldEnableNotify === true) {
        setIsNotifyClicked(false);
        ClickedCuratedNotifyMe.clicked = false;
      }
    }, [curatedForYou?.shouldEnableNotify]);

    const { allProfiles, totalProfiles } = useMemo(() => {
      let count = 0;
      const profiles: { userId: number; profilePhotoUrl: string }[] = [];
      curatedForYou?.categories?.forEach((category) => {
        count += category.profiles?.length ?? 0;
        if (profiles.length < 4) {
          const remaining = 4 - profiles.length;
          profiles.push(...(category.profiles?.slice(0, remaining) ?? []));
        }
      });

      return { allProfiles: profiles, totalProfiles: count };
    }, [curatedForYou]);

    const captureAboutMe = curatedForYou?.captureAboutMe ?? false;
    const captureIdealMatch = curatedForYou?.captureIdealMatch ?? false;
    const isInputDone = !captureAboutMe && !captureIdealMatch;
    const interviewType = captureAboutMe ? 'about_me' : 'ideal_match';

    const onPressCard = useCallback(() => {
      onPressMatchMaker(interviewType, 'card');
    }, [interviewType, onPressMatchMaker]);

    const onPressCall = useCallback(() => {
      onPressMatchMaker(interviewType, 'call');
    }, [interviewType, onPressMatchMaker]);

    const onPressChat = useCallback(() => {
      onPressMatchMaker(interviewType, 'chat');
    }, [interviewType, onPressMatchMaker]);

    const onPressProfile = useCallback(() => {
      onPressMatchMaker(interviewType, 'profile');
    }, [interviewType, onPressMatchMaker]);

    const handleGrant = useCallback(async () => {
      try {
        await requestOracleNotifyMe();
        ClickedCuratedNotifyMe.clicked = true;
        setIsNotifyClicked(true);
      } catch (error) {
        // Logger.error({ error: error as Error });
      }
    }, [requestOracleNotifyMe]);

    const onPressNotifyMe = useCallback(async () => {
      if (isNotifyClicked) {
        onPressMatchMaker(interviewType, 'card');
        return;
      }
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      // logMeetScreenEvent(EventEnum.AISearchScreen, 'Notify CTA clicked');

      try {
        const currentStatus = await NotificationManager.getPermissionStatus();
        if (currentStatus === 'GRANTED') {
          return handleGrant();
        }
        if (authToken && currentStatus === 'NOT_PROMPTED') {
          const status = await NotificationManager.requestPermission();
          await NotificationManager.updatePreferencesOnServer({
            isNotificationEnabled: status === 'GRANTED',
            authToken,
          });
          if (status === 'GRANTED') {
            return handleGrant();
          }
          return;
        }
        openNotificationSettings();
      } catch (error) {
        // Logger.error({ error: error as Error });
      }
    }, [
      authToken,
      handleGrant,
      interviewType,
      isNotifyClicked,
      onPressMatchMaker,
    ]);

    return (
      <Pressable style={styles.card} onPress={onPressCard}>
        <StyledText style={styles.cardTitle} variant="b2">
          {'MATCHMAKER'}
        </StyledText>
        {isInputDone ? (
          <View style={[styles.insideCard, { alignSelf: 'stretch' }]}>
            <LinearGradient
              colors={['#061521', '#05252C']}
              style={styles.bgGradient}
            />
            {totalProfiles > 0 ? (
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {allProfiles.slice(0, 4).map((profile) => (
                  <FastImage
                    key={profile.userId}
                    resizeMode="cover"
                    source={{ uri: profile.profilePhotoUrl }}
                    style={{ height: 68, aspectRatio: 0.63, borderRadius: 10 }}
                  />
                ))}
              </View>
            ) : (
              <FastImage
                resizeMode="cover"
                source={require('@images/common/blur-profiles.webp')}
                style={{ height: 72, width: '100%' }}
              />
            )}
            <StyledText style={styles.cardDescription} variant="b2-m">
              {totalProfiles > 0
                ? `Checkout todays curated profiles`
                : `Profiles will be shown here`}
            </StyledText>
            <View style={styles.matchmakerIcons}>
              {totalProfiles > 0 ? (
                <Pressable
                  style={styles.seeProfilesButton}
                  onPress={onPressProfile}
                >
                  <StyledText style={styles.seeProfilesText} variant="b2-m">
                    See profiles
                  </StyledText>
                  <View style={styles.profileCountBadge}>
                    <StyledText style={styles.profileCountText} variant="c2-m">
                      {totalProfiles}
                    </StyledText>
                  </View>
                </Pressable>
              ) : (
                <Pressable
                  style={styles.seeProfilesButton}
                  onPress={onPressNotifyMe}
                >
                  {isNotifyClicked ? (
                    <TickIcon color={colors.common.white} size={12} />
                  ) : (
                    <BellIcon color={colors.common.white} size={12} />
                  )}
                  <StyledText style={styles.seeProfilesText} variant="b2-m">
                    {isNotifyClicked ? 'Notified' : 'Notify me'}
                  </StyledText>
                </Pressable>
              )}
            </View>
          </View>
        ) : (
          <View style={[styles.insideCard, { alignSelf: 'stretch' }]}>
            <LinearGradient
              colors={['#061521', '#05252C']}
              style={styles.bgGradient}
            />
            <FastImage
              source={require('@images/common/voice-input-bg.webp')}
              style={styles.bgImage}
            />
            <FastImage
              source={require('@images/chat-screen/dating-coach.webp')}
              style={{ width: 50, aspectRatio: 1 }}
            />
            <StyledText style={styles.cardDescription} variant="b2-m">
              {`Talk to Riya and get curated matches daily`}
            </StyledText>
            <View style={styles.matchmakerIcons}>
              <Pressable style={styles.messageIcon} onPress={onPressChat}>
                <MessageIcon fillColor={colors.common.transparent} />
              </Pressable>
              <Pressable style={styles.callIcon} onPress={onPressCall}>
                <PhoneIcon color="white" size={18} />
              </Pressable>
            </View>
          </View>
        )}
      </Pressable>
    );
  }
);

const SelectionMenu: React.FC<SelectionMenuProps> = ({
  isMenuOpen,
  isMenuRendered,
  toggleMenu,
  onPressPeopleFinder,
  onPressMatchMaker,
  animatedOverlayStyle,
  animatedCardsContainerStyle,
  leftCardAnimatedStyle,
  rightCardAnimatedStyle,
  blurTarget,
}) => {
  if (!isMenuRendered) return null;

  return (
    <Animated.View
      pointerEvents={isMenuOpen ? 'auto' : 'none'}
      style={[styles.menuOverlay, animatedOverlayStyle]}
    >
      <Pressable style={StyleSheet.absoluteFill} onPress={toggleMenu}>
        <BlurView
          blurMethod="dimezisBlurView"
          blurTarget={blurTarget}
          intensity={25}
          style={styles.bgGradient}
          tint="light"
        />
        <LinearGradient
          style={styles.bgGradient}
          colors={[
            '#DEEDF733',
            '#DEEDF766',
            '#DEEDF799',
            '#DEEDF7CC',
            '#DEEDF7',
          ]}
        />
      </Pressable>
      <View style={{ gap: 32 }}>
        <Pressable style={styles.headerTitleRow} onPress={toggleMenu}>
          {/* <LinearGradient
            end={{ x: 1, y: 0 }}
            start={{ x: 0, y: 0 }}
            style={[styles.bgGradient, { opacity: 0.5 }]}
            colors={[
              '#E6F1F900',
              '#E6F2F9B2',
              '#F5FAFF',
              '#E6F2F9B2',
              '#E9F3FA00',
            ]}
          /> */}
          <FastImage
            resizeMode="contain"
            source={require('@images/phone-number-screen/doge.webp')}
            style={styles.dogeImage}
          />
          <StyledText variant="b-ultra">Pick a way to find a match</StyledText>
        </Pressable>
        <Animated.View
          style={[styles.cardsContainer, animatedCardsContainerStyle]}
        >
          <Animated.View shouldRasterizeIOS style={leftCardAnimatedStyle}>
            <PeopleFinderCard onPressPeopleFinder={onPressPeopleFinder} />
          </Animated.View>
          <Animated.View shouldRasterizeIOS style={rightCardAnimatedStyle}>
            <MatchMakerCard onPressMatchMaker={onPressMatchMaker} />
          </Animated.View>
        </Animated.View>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  bgGradient: StyleSheet.absoluteFillObject,
  bgImage: {
    bottom: 0,
    left: 0,
    opacity: 0.5,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  borderView: {
    flex: 1,
    padding: 1,
  },
  callIcon: {
    alignItems: 'center',
    backgroundColor: callBg,
    borderRadius: borderRadii.full,
    flex: 1,
    height: 36,
    justifyContent: 'center',
  },
  card: {
    alignItems: 'center',
    backgroundColor: colors.common.black,
    borderRadius: borderRadii.xl,
    height: 224,
    overflow: 'hidden',
    width: (screenWidth - 60) / 2,
  },
  cardDescription: {
    color: colors.background.arcticBlue,
    flex: 1,
    textAlign: 'center',
  },
  cardTitle: {
    color: colors.background.tidalGreen,
    fontSize: 10,
    letterSpacing: 2,
    lineHeight: 14,
    paddingVertical: 4,
  },
  cardsContainer: {
    flexDirection: 'row',
    gap: 17,
    justifyContent: 'center',
  },
  dogeImage: {
    aspectRatio: 1,
    height: 32,
  },
  headerTitleRow: {
    alignItems: 'center',
    gap: 20,
    padding: 12,
  },
  insideCard: {
    alignItems: 'center',
    borderRadius: borderRadii.xl,
    flex: 1,
    gap: 16,
    overflow: 'hidden',
    padding: 10,
  },
  matchmakerIcons: {
    flexDirection: 'row',
    gap: 10,
    height: 36,
    width: '100%',
  },
  menuOverlay: {
    ...StyleSheet.absoluteFillObject,
    gap: dimensions[4],
    justifyContent: 'flex-end',
    paddingBottom: dimensions[22],
  },
  messageIcon: {
    alignItems: 'center',
    backgroundColor: colors.common.white + convertBase100ToHex(12),
    borderRadius: borderRadii.full,
    flex: 1,
    height: 36,
    justifyContent: 'center',
  },
  profileCountBadge: {
    alignItems: 'center',
    backgroundColor: colors.semantics.cinnamonRed,
    borderRadius: borderRadii.full,
    height: 14,
    justifyContent: 'center',
    minWidth: 14,
    paddingHorizontal: 3,
  },
  profileCountText: {
    color: colors.common.white,
  },
  searchBar: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.background.arcticBlue,
    borderRadius: borderRadii.full,
    opacity: 0.2,
  },
  searchBarWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
    height: 36,
    paddingHorizontal: 8,
  },
  searchText: {
    color: colors.common.white_50,
    flex: 1,
  },
  seeProfilesButton: {
    alignItems: 'center',
    backgroundColor: colors.common.white + convertBase100ToHex(12),
    borderRadius: borderRadii.full,
    flexDirection: 'row',
    gap: dimensions[1],
    height: 36,
    justifyContent: 'center',
    width: '100%',
  },
  seeProfilesText: {
    color: colors.background.arcticBlue,
  },
});

export default SelectionMenu;
