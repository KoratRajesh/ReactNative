import {
  View,
  Text,
  FlatList,
  Linking,
  Platform,
  ScrollView,
  Modal,
  Pressable,
  Dimensions,
} from 'react-native';

import FastImage from 'react-native-fast-image';

import {
  BottomSheet,
  BottomSheetProvider,
  BottomSheetRef,
  BaseButton,
  ShareIcon,
  StyledText,
  OutlinedText,
} from '@components';
import Share from 'react-native-share';
import styles from './styles';
import { Props } from './types';
import { borderRadii, colors, dimensions } from '@foundation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import { captureRef } from 'react-native-view-shot';
import { PlatformTile } from '../../../Home/screens/MemeSwipe/components/MemeShareSheet/components';
import { PlatformList } from '../../../Home/screens/MemeSwipe/components/MemeShareSheet/components/PlatformSection/types';
import {
  SHAREABLE_PLATFORM_LIST,
  useCityInterestsMutation,
  useForceUpdateQuery,
  useInviteResultQuery,
  useInviteShareContentMutation,
  useLaunchPartyMutation,
  useUserDetailsQuery,
} from '@hooks';

import { saveToLibraryAsync } from 'expo-media-library';
import {
  openNativeShareSheet,
  shareAsSMS,
  shareToInstagramDirect,
  shareToInstagramStory,
  shareToSnapchat,
  shareToTwitter,
  shareToWhatsapp,
} from '@hooks/memeData/useShareMemeMutation/utils';
import { ResizeMode } from 'expo-av';
import { useQueryClient } from '@providers';
import { Logger, QueryKeyGenerator } from '@utils';
import { AnalyticsManager, EventEnum } from '@managers';
import appsFlyer from 'react-native-appsflyer';
import Constants from 'expo-constants';
import { QueryData } from '@hooks/memeData/useInviteResultQuery';
import AnimatedLottieView from 'lottie-react-native';
import { HeaderProfileButton } from '../../../Home/components';
import Toast from 'react-native-toast-message';

const SwipeResultScreen = ({ navigation }: Props) => {
  const appsFlyerOptions: Record<string, string> =
    Constants.expoConfig?.extra?.appsFlyerOptions;

  const gradientColors = [
    'rgba(215, 235, 155, 1)',
    'rgba(215, 235, 155, 0.94)',
    'rgba(215, 235, 155, 0.8)',
    'rgba(215, 235, 155, 0.0)',
  ];

  const eventGradientColors = [
    'rgba(0,0,0, 0.0)',
    'rgba(0,0,0, 0.4)',
    'rgba(0,0,0, 0.8)',
    'rgba(0, 0, 0, 0.94)',
    'rgba(0, 0, 0, 1)',
  ];

  const { data } = useInviteResultQuery();

  const { data: userId } = useUserDetailsQuery({
    select: (userDetails) => userDetails.userId,
    notifyOnChangeProps: ['data'],
  });
  const { mutate } = useLaunchPartyMutation({});

  const { mutateAsync: cityMutation } = useCityInterestsMutation({});

  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const queryClient = useQueryClient();
  const onPressShare = async () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.PreLaunch,
      eventName: 'Share Button',
    });
    bottomSheetRef.current?.present();
  };

  const navigateToProfileScreen = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.PreLaunch,
      eventName: 'Claim Now Button',
    });
    navigation.navigate('UserProfile', {
      screen: 'UserProfileOverview',
      params: { initialCard: 'SUBSCRIPTION' },
    });
  };

  const onPressCancel = () => {
    // if (navigation.canGoBack()) {
    //   navigation.goBack();
    // }
    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.PreLaunch,
    //   eventName: 'Cross Button',
    // });
    setShowModal(true);
  };

  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.PreLaunch,
      eventName: 'Result Appeared',
      properties: {
        sessionId: data?.sessionId ?? '',
        personality: data?.personalityHeader ?? '',
      },
    });
  }, [data]);

  const closeModal = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.PreLaunch,
      eventName: 'Cancel Button',
    });
    setShowModal(false);
  };

  const onClickPlayAgain = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.PreLaunch,
      eventName: 'Play Again Button',
    });
    queryClient.invalidateQueries({
      exact: true,
      queryKey: QueryKeyGenerator.InviteSwipeableMemes(),
    });
    navigation.reset({
      index: 0,
      routes: [
        {
          name: 'MemeSwipe',
          params: {
            resetGame: true,
          },
        },
      ],
    });
  };

  const { top } = useSafeAreaInsets();

  const [showModal, setShowModal] = useState(false);

  const [inviteFriends, setInviteFriends] = useState(false);

  const [inviteFriendsCity, setInviteFriendsCity] = useState(false);

  useEffect(() => {
    setInviteFriends(data?.inviteForLaunch?.state !== 'SELF');
  }, [data?.inviteForLaunch?.state]);

  useEffect(() => {
    setInviteFriendsCity(data?.openCityMeta?.state !== 'SELF');
  }, [data?.openCityMeta?.state]);

  const { data: matchWithGender } = useUserDetailsQuery({
    select: (data) => data.matchWithGenders,
    notifyOnChangeProps: ['data'],
  });
  const imageSources = {
    Female: require('@assets/images/invite-flow/women-grid.webp'),
    Male: require('@assets/images/invite-flow/men-grid.webp'),
    'Non-Binary': require('@assets/images/invite-flow/non-binary-grid.webp'),
  };

  const pressHandler = async () => {
    if (data?.openCityMeta?.state === 'SELF') {
      setCityLoading(true);

      await cityMutation({ hasInvitedFriends: false });
      setCityLoading(false);
      Toast.show({
        type: 'successToast',
        text1: 'Thanks for voting!',
      });
      queryClient.setQueryData(
        QueryKeyGenerator.InviteSwipeResult(),
        (data: QueryData) => {
          return {
            ...data,
            openCityMeta: data.openCityMeta && {
              ...data.openCityMeta,
              state: 'FRIENDS',
            },
          };
        }
      );
    } else {
      cityMutation({ hasInvitedFriends: true });
      AnalyticsManager.logEvent({
        eventType: EventEnum.PreLaunch,
        eventName: 'Invite Friends City Restricted',
      });
      appsFlyer.generateInviteLink(
        {
          brandDomain: appsFlyerOptions.brandDomain,
          channel: '',
          campaign: 'waitlist_friend_invites',
          customerID: userId ? userId.toString() : '0000',
        },
        async (link: string) => {
          setLoading(false);
          await Share.open({
            message: data?.openCityMeta?.copies.FRIENDS.rsvpText,
            url: link,
          });
        },
        async (err) => {
          setLoading(false);
          Logger.error({
            error: new Error('Failed to share invite link', { cause: err }),
          });
        }
      );
    }
  };

  const onPressVideo = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.PreLaunch,
      eventName: 'How Schmooze Works',
    });
    navigation.navigate('VideoFullScreen');
  };

  const forceUpdateRef = useRef<BottomSheetRef>(null);
  const { data: forceUpdate } = useForceUpdateQuery();
  useEffect(() => {
    if (forceUpdate && forceUpdate.show) {
      forceUpdateRef.current?.present();
    }
  }, [forceUpdate]);

  const [asset, setAsset] = useState(null);

  if (matchWithGender?.filter((data) => data === 'Non-Binary')) {
    if (asset === null) setAsset(imageSources['Non-Binary']);
  } else if (matchWithGender?.filter((data) => data === 'Male')) {
    if (asset === null) setAsset(imageSources['Male']);
  } else if (matchWithGender?.filter((data) => data === 'Female')) {
    if (asset === null) setAsset(imageSources['Female']);
  } else {
    if (asset === null) setAsset(imageSources['Non-Binary']);
  }

  const [loading, setLoading] = useState(false);
  const [cityLoading, setCityLoading] = useState(false);
  useEffect(() => {
    const listener = navigation.addListener('beforeRemove', (e) => {
      // Prevent default behavior of leaving the screen

      if (e.data.action.type === 'GO_BACK') e.preventDefault();

      // Prompt the user before leaving the screen
      setShowModal(true);
    });
    return listener;
  }, [navigation]);

  return (
    <BottomSheetProvider>
      <View style={[styles.wrapper, { paddingTop: top }]}>
        <View style={styles.headerWrapper}>
          <View>
            <HeaderProfileButton onPress={navigateToProfileScreen} />
          </View>
          <OutlinedText>SCHMOOZE</OutlinedText>
        </View>
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.resultWrapper}>
            <View style={{ flexDirection: 'row', gap: dimensions[1] }}>
              <FastImage
                source={require('@assets/images/invite-flow/result-star.webp')}
                style={{
                  height: dimensions[6],
                  width: dimensions[6],
                }}
              />
              <StyledText variant="h4">Schmooze thinks you are</StyledText>
            </View>
            <View style={styles.innerWrapper}>
              <Text style={styles.resultHeader}>{data?.personalityHeader}</Text>
              <Text style={styles.resultText}>{data?.personalityText}</Text>
            </View>
            <StyledText style={{ alignSelf: 'center' }} variant="c1-m">
              🥳 {data?.shareCount} people shared with their friends
            </StyledText>
            <View style={styles.shareWrapper}>
              <Pressable onPress={onPressCancel}>
                <FastImage
                  source={require('@assets/images/invite-flow/retry.webp')}
                  style={{
                    height: dimensions[12],
                    width: dimensions[12],
                  }}
                />
              </Pressable>
              <View style={{ flex: 1 }}>
                <BaseButton
                  icon={<ShareIcon color={colors.white} />}
                  label="Share Result"
                  onPress={onPressShare}
                />
              </View>
            </View>
            <FastImage
              source={require('@assets/images/invite-flow/result-doge.webp')}
              style={styles.dogeImage}
            />
          </View>
          {!data?.isWhitelistedRegion ? (
            <View style={styles.otherCityWrapper}>
              <FastImage
                source={require('@gif/common/not-in-city.gif')}
                style={{
                  borderRadius: borderRadii['sm'],
                  flex: 1,
                  width: '100%',
                }}
              />
              <View
                style={{
                  margin: 16,
                  gap: dimensions[3],
                }}
              >
                <StyledText
                  variant="b1-m"
                  style={{
                    textAlign: 'center',
                  }}
                >
                  {data?.openCityMeta?.copies.SELF.body}
                </StyledText>
                <BaseButton
                  isLoading={cityLoading}
                  label={inviteFriendsCity ? 'Invite Friends' : 'Hell Yeah!'}
                  onPress={pressHandler}
                />
              </View>
              <LinearGradient
                colors={gradientColors}
                style={styles.gradientWrapper}
              >
                <StyledText
                  style={{ alignSelf: 'center', marginTop: 20 }}
                  variant="h3"
                >
                  {data?.openCityMeta?.copies.SELF.header}
                </StyledText>
              </LinearGradient>
            </View>
          ) : null}

          {data?.inviteForLaunch ? (
            <View style={styles.eventWrapper}>
              <FastImage
                style={styles.eventImage}
                source={{
                  uri: 'https://media.tenor.com/YS_3Ce0xQZUAAAAC/kid-dance.gif',
                }}
              />

              <LinearGradient
                colors={eventGradientColors}
                style={styles.inviteGradientWrapper}
              >
                <StyledText
                  variant="h2"
                  style={{
                    // alignSelf: 'center',
                    marginTop: 20,
                    color: colors.white,
                    marginHorizontal: dimensions[4],
                  }}
                >
                  {
                    data?.inviteForLaunch?.copies[
                      data?.inviteForLaunch.state ?? 'SELF'
                    ].header
                  }
                </StyledText>
                <StyledText
                  numberOfLines={10}
                  variant="b1-m"
                  style={{
                    color: colors.white,
                    flexWrap: 'wrap',
                    flex: 1,

                    marginHorizontal: dimensions[4],
                    marginBottom: dimensions[4],
                    marginTop: dimensions[2],
                  }}
                >
                  {
                    data?.inviteForLaunch?.copies[
                      data?.inviteForLaunch.state ?? 'SELF'
                    ].body
                  }
                </StyledText>
                <View
                  style={{
                    marginHorizontal: dimensions[2],
                    marginBottom: dimensions[4],
                  }}
                >
                  <BaseButton
                    isLoading={loading}
                    label={inviteFriends ? 'Invite Friends' : 'Interested?'}
                    size="lg"
                    onPress={async () => {
                      if (data?.inviteForLaunch?.state === 'SELF') {
                        mutate({ hasInvitedFriends: false });
                        setLoading(true);
                        await Linking.openURL(
                          data.inviteForLaunch.copies.SELF.waMeLink
                        );
                        setLoading(false);
                        queryClient.setQueryData(
                          QueryKeyGenerator.InviteSwipeResult(),
                          (data: QueryData) => {
                            return {
                              ...data,
                              inviteForLaunch: data.inviteForLaunch && {
                                ...data.inviteForLaunch,
                                state: 'FRIENDS',
                              },
                            };
                          }
                        );
                      } else {
                        mutate({ hasInvitedFriends: true });
                        setLoading(true);
                        if (Platform.OS === 'ios') {
                          appsFlyer.generateInviteLink(
                            {
                              brandDomain: appsFlyerOptions.brandDomain,
                              channel: '',
                              campaign: 'launch_party_invites',
                              customerID: userId ? userId.toString() : '0000',
                            },
                            async (link: string) => {
                              setLoading(false);
                              await Share.shareSingle({
                                social: Share.Social.WHATSAPP,
                                forceDialog: true,
                                message:
                                  data.inviteForLaunch?.copies.FRIENDS
                                    .rsvpText ?? '',
                                url: link,
                              });
                            },
                            async (err) => {
                              setLoading(false);
                              Logger.error({
                                error: new Error(
                                  'Failed to share invite link',
                                  { cause: err }
                                ),
                              });
                            }
                          );
                        } else {
                          appsFlyer.generateInviteLink(
                            {
                              brandDomain: appsFlyerOptions.brandDomain,
                              channel: '',
                              campaign: 'launch_party_invites',
                              customerID: userId ? userId.toString() : '0000',
                            },
                            async (link: string) => {
                              setLoading(false);
                              await Share.shareSingle({
                                social: Share.Social.WHATSAPP,
                                forceDialog: true,
                                message:
                                  data.inviteForLaunch?.copies.FRIENDS
                                    .rsvpText ?? '',
                                url: link,
                              });
                            },
                            async (err) => {
                              setLoading(false);
                              Logger.error({
                                error: new Error(
                                  'Failed to share invite link',
                                  { cause: err }
                                ),
                              });
                            }
                          );
                        }
                      }
                    }}
                  />
                </View>
              </LinearGradient>
            </View>
          ) : null}
          {data?.isWhitelistedRegion ? (
            <View style={styles.profileCompleteWrapper}>
              <LinearGradient
                colors={[colors.white, colors.white, '#EAFCC7']}
                style={{
                  width: '100%',
                  borderRadius: 12,
                  padding: 16,
                  gap: dimensions[3],
                  marginTop: dimensions[4],
                  shadowRadius: 10,
                  shadowColor: colors.black,
                  shadowOpacity: 1,
                }}
              >
                <AnimatedLottieView
                  autoPlay
                  source={require('@lottie/pre-launch/gift-box.json')}
                  style={{
                    height: 100,
                    width: 100,
                    alignSelf: 'center',
                  }}
                />
                <StyledText
                  style={{
                    textAlign: 'center',
                    alignSelf: 'center',
                  }}
                >
                  A chance to earn
                </StyledText>
                <StyledText
                  variant="h4"
                  style={{
                    textAlign: 'center',
                  }}
                >
                  Early User badge and get free Schmooze Premium!
                </StyledText>
                <BaseButton
                  label="Claim now"
                  size="lg"
                  onPress={navigateToProfileScreen}
                />
              </LinearGradient>
            </View>
          ) : null}
          {data?.isWhitelistedRegion ? (
            <View style={styles.matchesWrapper}>
              <FastImage source={asset!} style={styles.gridImageWrapper} />
              <View style={styles.countdownWrapper}>
                <StyledText>
                  Schmooze officially launching in{'\n'}India in
                </StyledText>
                <View style={{ flex: 1 }} />
                <FastImage
                  resizeMode="contain"
                  source={require('@assets/images/invite-flow/calendar-countdown.webp')}
                  style={{ height: 45, width: 45 }}
                />
                <StyledText style={styles.countdownText} variant="b-ultra">
                  {data?.launchesIn}
                </StyledText>
              </View>
              <LinearGradient
                colors={gradientColors}
                style={styles.gradientWrapper}
              >
                <StyledText
                  style={{ alignSelf: 'center', marginTop: 20 }}
                  variant="b2-m"
                >
                  {data?.vibingWithCount} people in your region match your vibe
                </StyledText>
              </LinearGradient>
            </View>
          ) : null}
          <View style={styles.videoWrapper}>
            <View
              style={{
                flexDirection: 'row',
                alignContent: 'center',
                alignItems: 'center',
                gap: dimensions[2],
              }}
            >
              <FastImage
                source={require('@assets/images/phone-number-screen/doge.webp')}
                style={{ height: dimensions[8], aspectRatio: 1 / 1 }}
              />
              <StyledText variant="h4">
                Still wondering how schmooze {'\n'} works?
              </StyledText>
            </View>
            <Pressable onPress={onPressVideo}>
              <FastImage
                resizeMode={ResizeMode.COVER}
                source={{
                  uri: 'https://res.cloudinary.com/schmooze/video/upload/v1688131703/app-assets/syd_video_tlo3li.jpg',
                }}
                style={{
                  marginTop: dimensions[4],
                  backgroundColor: colors.red,
                  width: '100%',
                  flex: 1,
                  flexDirection: 'column',
                  alignContent: 'center',
                  alignItems: 'center',
                  aspectRatio: 3 / 4,
                  borderRadius: borderRadii['sm'],
                }}
              />

              <FastImage
                source={require('@assets/images/invite-flow/play-large.webp')}
                style={styles.playButton}
              />
            </Pressable>
          </View>
        </ScrollView>
        <BottomSheet ref={bottomSheetRef}>
          <BottomSheetContent />
        </BottomSheet>
        <BottomSheet
          ref={forceUpdateRef}
          enableDismissOnClose={false}
          enableHandlePanningGesture={false}
          enablePanDownToClose={false}
          pressBehaviour="none"
        >
          <ForceUpdateBottomSheetContent
            header={forceUpdate?.header ?? ''}
            moreText={forceUpdate?.moreText ?? ''}
          />
        </BottomSheet>
      </View>
      <Modal
        transparent
        animationType="fade"
        visible={showModal}
        onRequestClose={closeModal}
      >
        <Pressable onPress={closeModal}>
          <View style={styles.modal}>
            <View
              style={{
                backgroundColor: colors.white,
                padding: dimensions[4],
                borderRadius: borderRadii['sm'],
              }}
            >
              <View
                style={{
                  flexDirection: 'row',
                  gap: dimensions[2],
                  margin: dimensions[3],
                  alignContent: 'center',
                  justifyContent: 'center',
                }}
              >
                <FastImage
                  source={require('@assets/images/phone-number-screen/doge.webp')}
                  style={{ height: dimensions[10], width: dimensions[10] }}
                />
                <StyledText variant="b1-m">
                  Are you sure you want to go back and play again? It will erase
                  the current insight
                </StyledText>
              </View>
              <View style={styles.modalButtonWrapper}>
                <Pressable onPress={closeModal}>
                  <StyledText style={styles.modalButton} variant="b1-m">
                    Cancel
                  </StyledText>
                </Pressable>
                <Pressable onPress={onClickPlayAgain}>
                  <StyledText style={styles.modalButton} variant="b1-m">
                    Play Again
                  </StyledText>
                </Pressable>
              </View>
            </View>
          </View>
        </Pressable>
      </Modal>
    </BottomSheetProvider>
  );
};

const ForceUpdateBottomSheetContent = ({ header, moreText }) => {
  const openStore = () => {
    Linking.openURL(
      Platform.OS === 'ios'
        ? 'https://apps.apple.com/in/app/schmooze/1551217274'
        : 'https://play.google.com/store/apps/details?id=com.schmoozeapps.schmooze'
    );
  };

  return (
    <View
      style={{
        justifyContent: 'center',

        flexDirection: 'column',
        alignItems: 'center',
        flex: 1,
        width: '100%',
        padding: dimensions[4],
        gap: dimensions[3],
      }}
    >
      <OutlinedText variant="h2-pro">Update Now!</OutlinedText>
      <AnimatedLottieView
        autoPlay
        source={require('@assets/lottie/common/force-update.json')}
        style={{ height: 200, width: 200 }}
      />
      <StyledText variant="h4">{header}</StyledText>
      <StyledText
        style={{ textAlign: 'center', color: colors.onyx }}
        variant="b2-m"
      >
        {moreText}
      </StyledText>
      <View
        style={{
          width: Dimensions.get('screen').width - 40,
          marginTop: dimensions[4],
        }}
      >
        <BaseButton label={'Update Schmooze'} size="lg" onPress={openStore} />
      </View>
    </View>
  );
};

const BottomSheetContent = () => {
  const { data } = useInviteResultQuery();

  const { mutate } = useInviteShareContentMutation({});

  const checkIsAppInstalled = async (
    platform: typeof SHAREABLE_PLATFORM_LIST[number],
    isVideo: boolean
  ) => {
    if (platform.name === 'Text') {
      return false;
    }

    if (platform.name === 'Others') {
      return true;
    }

    // Sharing videos does not work with Twitter.
    if (platform.name === 'X' && isVideo) {
      return false;
    }

    const isValidPackage = platform.packageName.startsWith('com.');
    if (!isValidPackage) {
      return false;
    }

    try {
      if (Platform.OS === 'android') {
        const { isInstalled } = await Share.isPackageInstalled(
          platform.packageName
        );
        return isInstalled;
      } else {
        // Snapchat and acebook
        if (platform.id === 5 || platform.id == 2) {
          return false;
        }

        const appUrlScheme = `${platform.iosPackageName}://`;
        const isSchemeSupported̉ = await Linking.canOpenURL(appUrlScheme);
        return isSchemeSupported̉;
      }
    } catch (e) {
      return false;
    }
  };
  const [installedPlatformsData, setInstalledPlatformsData] = useState<{
    list: PlatformList;
    isInitialized: boolean;
  }>({
    list: [
      {
        id: null,
        iosPackageName: null,
        packageName: null,
        name: 'Download',
      },
    ],
    isInitialized: false,
  });
  useEffect(() => {
    const checkAllPlatforms = async () => {
      const installedPlatformList: PlatformList = [];

      for (const platform of SHAREABLE_PLATFORM_LIST) {
        const isInstalled = await checkIsAppInstalled(platform, false);
        if (isInstalled) {
          installedPlatformList.push(platform);
        }
      }

      setInstalledPlatformsData((data) => {
        installedPlatformList.push(...data.list);

        return {
          isInitialized: true,
          list: installedPlatformList,
        };
      });
    };

    checkAllPlatforms();
  }, []);

  const captureAndShareScreenshot = async () => {
    try {
      const localUri = await captureRef(imageRef, {
        quality: 1,
        format: 'png',
      });

      if (localUri) {
        return localUri;
      }
    } catch (e) {
      //console.log(e);
    }
  };

  const imageRef = useRef(null);

  return (
    <View>
      <View ref={imageRef} style={styles.shareCardWrapper}>
        <FastImage
          source={require('@assets/images/invite-flow/background-rays.webp')}
          style={styles.backgroundRays}
        />
        <View>
          <View
            style={{
              flexDirection: 'row',
              gap: dimensions[1],
              marginHorizontal: dimensions[4],
            }}
          >
            <FastImage
              source={require('@assets/images/invite-flow/result-star.webp')}
              style={{
                height: dimensions[6],
                width: dimensions[6],
              }}
            />
            <StyledText
              variant="h4"
              style={{
                color: colors.tfBlue,
              }}
            >
              Schmooze thinks you are
            </StyledText>
          </View>
          <View style={styles.shareInnerWrapper}>
            <Text style={styles.resultHeader}>{data?.personalityHeader}</Text>
            <Text style={styles.resultText}>{data?.personalityText}</Text>
            <FastImage
              source={require('@assets/images/invite-flow/result-doge.webp')}
              style={styles.dogeShareImage}
            />
          </View>
        </View>
        <FastImage
          source={require('@assets/images/invite-flow/watermark.webp')}
          style={styles.doodleImageWrapper}
        />
      </View>

      <View style={styles.shareRowWrapper}>
        <StyledText>Share to</StyledText>
        <FlatList
          horizontal
          scrollEnabled
          data={installedPlatformsData.list}
          keyExtractor={(_, i) => i.toString()}
          showsHorizontalScrollIndicator={false}
          renderItem={({ item }) => {
            const nameFragments = item.name.split('_');
            const pressHandler = async () => {
              const url = await captureAndShareScreenshot();
              if (url) {
                switch (item.name) {
                  case 'Download':
                    saveToLibraryAsync(
                      Platform.OS === 'android' ? `file:///${url}` : url ?? ''
                    );
                    break;
                  case 'Instagram_Direct':
                    shareToInstagramDirect({
                      url,
                      type: 'image',
                      isLocal: true,
                    });
                    break;
                  case 'WhatsApp':
                    shareToWhatsapp({ url, type: 'image', isLocal: true });
                    break;
                  case 'Instagram_Stories':
                    shareToInstagramStory({
                      url,
                      type: 'image',
                      isLocal: true,
                    });
                    break;
                  case 'Text':
                    shareAsSMS({
                      url,
                      type: 'image',
                      isLocal: true,
                      contacts: [],
                    });
                    break;
                  case 'X':
                    shareToTwitter({ url, type: 'image', isLocal: true });
                    break;
                  case 'Snapchat':
                    shareToSnapchat({ url, type: 'image', isLocal: true });
                    break;
                  case 'Others':
                    openNativeShareSheet({ url, type: 'image', isLocal: true });
                    break;
                }
                mutate({
                  authToken: '',
                  platformId: item.id ?? 0,
                  sessionId: data?.sessionId ?? '',
                });
              }
              /**
               * id for "download" is 11. Wherever possible, number comparision should be
               * preferred over string comparision. The data is in platformList.ts for now
               * but later on it has to be fetched from backend.
               */
              // if (item.name === 'Download') {
              //   downloadMutation.mutate({
              //     contentType,
              //     contentUrl,
              //     memeId: contentId,
              //   });
              // } else {
              //   shareMutation.mutate({
              //     contentType,
              //     contentUrl,
              //     memeId: contentId,
              //     type: 'external',
              //     platformId: item.id,
              //     platformName: item.name,
              //   });
              // }
              // onPlatformPress();
            };

            return (
              <PlatformTile
                title={nameFragments[1] ?? nameFragments[0]}
                onPress={pressHandler}
              />
            );
          }}
        />
      </View>
    </View>
  );
};

export default SwipeResultScreen;
