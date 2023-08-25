import { Dimensions, Linking, Platform, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  Show,
  OutlinedText,
  ScreenFrame,
  StyledText,
  BottomSheetProvider,
  BottomSheet,
  BaseButton,
  BottomSheetRef,
} from '@components';
import {
  CardStack,
  MemeLoadingFallback,
  MemeShareSheet,
} from '../../../Home/screens/MemeSwipe/components';

import { useQueryClient } from '@providers';

import {
  useAuth,
  useForceUpdateQuery,
  useInviteSwipeContent,
  useInviteSwipeContentMutation,
} from '@hooks';

import { colors, dimensions, gridSystem } from '@foundation';
import styles from './styles';

import type {
  MemeSwipeAction,
  Props,
  MemeInteractionPayload,
  ContentContainerProps,
} from './types';
import type { MemeSwipeableItem, PromoSwipeableItem } from '@types';

import { useEffect, useRef, useState } from 'react';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import { SwipeableContentQueryData } from '@hooks/memeData/useSwipeableContent';
import { QueryKeyGenerator } from '@utils';
import { AccountActionButtons } from '../../../Settings/components';
import { InviteMemeInteraction } from '@api/v1/posts/types';
import { QueryData } from '@hooks/memeData/useInviteResultQuery';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import AnimatedLottieView from 'lottie-react-native';
import { HeaderProfileButton } from '../../../Home/components';
import {
  MemeShareSheetProvider,
  useMemeShareSheet,
} from '../../../Home/screens/MemeSwipe/providers';

const InviteMemeSwipeScreen = ({ navigation, route }: Props) => {
  const { top, bottom } = useSafeAreaInsets();
  const resetGame = route.params?.resetGame;

  const { data } = useInviteSwipeContent();

  const lastStatus = data?.lastStatus ?? null;

  useEffect(() => {
    if (
      !primitiveStorage.getBoolean(
        MetaInfoStorageKeys.InviteMemeSwipeFUECompleted
      )
    ) {
      navigation.navigate('MemeSwipeFUE', { showRelate: false });
      primitiveStorage.set(
        MetaInfoStorageKeys.InviteMemeSwipeFUECompleted,
        true
      );
    }
  }, [data, navigation]);

  const { data: forceUpdate } = useForceUpdateQuery();

  const forceUpdateRef = useRef<BottomSheetRef>(null);

  useEffect(() => {
    if (forceUpdate && forceUpdate.show) {
      forceUpdateRef.current?.present();
    }
  }, [forceUpdate]);

  const routeToResults = () => {
    // if (!resetGame) return;

    if (resetGame !== true && !!lastStatus?.personality_text) {
      forceUpdateRef.current?.dismiss();
      setTimeout(() => {
        navigation.navigate('SwipeResult');
      }, 0);
    }
  };

  const navigateToProfileScreen = () => {
    navigation.navigate('UserProfile', { screen: 'UserProfileOverview' });
  };

  return (
    <BottomSheetProvider>
      <MemeShareSheetProvider SheetComponent={MemeShareSheet}>
        <ScreenFrame>
          <View
            style={{
              flex: 1,
              gap: dimensions[5],
              paddingBottom: dimensions[5.5] + bottom,
              paddingTop: top,
              paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
            }}
          >
            <View style={styles.inviteHeader}>
              <HeaderProfileButton onPress={navigateToProfileScreen} />
              <View style={styles.headerText}>
                <OutlinedText shadowVariant="sm" variant="h2-pro">
                  Schmooze
                </OutlinedText>
              </View>
              <AccountActionButtons />
            </View>
            <ContentContainer
              routeToResults={routeToResults}
              onCompleteSwipe={() => {
                navigation.navigate('ResultLoader');
              }}
            />
          </View>
        </ScreenFrame>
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
      </MemeShareSheetProvider>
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

const ContentContainer = ({
  onCompleteSwipe,
  routeToResults,
}: ContentContainerProps) => {
  const [memeInteractions, setMemeInteractions] = useState(
    [] as MemeInteractionPayload[]
  );
  const { showSheet: showMemeShareSheet } = useMemeShareSheet();
  const { data, isError, isFetching } = useInviteSwipeContent();
  const dataList = data?.list ?? [];
  const lastStatus = data?.lastStatus ?? null;
  const [length, setLength] = useState<number | null>(null);

  useEffect(() => {
    if (data && !length) {
      setLength(data?.list?.length ?? null);
    }
  }, [data, length]);
  const queryClient = useQueryClient();

  if (lastStatus) {
    queryClient.setQueryData<QueryData>(
      QueryKeyGenerator.InviteSwipeResult(),
      () => {
        return {
          personalityHeader: lastStatus?.personality_header,
          personalityText: lastStatus?.personality_text,
          launchesIn: lastStatus.launches_in,
          shareCount: lastStatus.share_count,
          vibingWithCount: lastStatus.vibing_with_count,
          sessionId: lastStatus.session_id,
          isWhitelistedRegion: lastStatus.is_whitelisted_region,
          inviteForLaunch: lastStatus.invite_for_launch && {
            state: lastStatus.invite_for_launch?.state,
            copies: {
              SELF: {
                header: lastStatus.invite_for_launch?.copies?.SELF?.header,
                body: lastStatus.invite_for_launch?.copies?.SELF?.body,
                rsvpText: lastStatus.invite_for_launch?.copies?.SELF?.rsvp_text,
                waMeLink:
                  lastStatus.invite_for_launch?.copies?.SELF?.wa_me_link,
              },
              FRIENDS: {
                header: lastStatus.invite_for_launch?.copies?.FRIENDS?.header,
                body: lastStatus.invite_for_launch?.copies?.FRIENDS?.body,
                rsvpText:
                  lastStatus.invite_for_launch?.copies?.FRIENDS?.rsvp_text,
              },
            },
          },
          openCityMeta: lastStatus.open_city_meta && {
            state: lastStatus.open_city_meta?.state,
            copies: {
              SELF: {
                header: lastStatus.open_city_meta?.copies?.SELF?.header,
                body: lastStatus.open_city_meta?.copies?.SELF?.body,
                rsvpText: lastStatus.open_city_meta?.copies?.SELF?.rsvp_text,
              },
              FRIENDS: {
                header: lastStatus.open_city_meta?.copies?.FRIENDS?.header,
                body: lastStatus.open_city_meta?.copies?.FRIENDS?.body,
                rsvpText: lastStatus.open_city_meta?.copies?.FRIENDS?.rsvp_text,
              },
            },
          },
        };
      }
    );
    routeToResults();
  }

  setTimeout(() => {
    if (data && dataList.length === 0 && !isFetching) {
      mutate({
        posts: memeInteractions as InviteMemeInteraction[],
        sessionId: data.sessionId,
        authToken: authToken ?? '',
      });
      onCompleteSwipe();
    }
  }, 0);

  const authToken = useAuth((auth) => auth.token);
  const { mutate } = useInviteSwipeContentMutation({});

  // const { mutate } = useSwipeContentMutation({
  //   onMutate: () => {
  //     if (dataList.length <= MIN_MEMES_COUNT && !isFetching) {
  //       refetch();
  //     }

  //     if (
  //       getCanFetchMoreMatches(
  //         MemeSwipeCountManager.swipeCount + 1,
  //         matchEquationData?.equation ?? '5+7x'
  //       )
  //     ) {
  //       queryClient.invalidateQueries({
  //         exact: true,
  //         queryKey: QueryKeyGenerator.MatchUsers(),
  //       });
  //     }

  //     MemeSwipeCountManager.increment();
  //   },
  // });

  const isEmptyAndLoading = (dataList?.length ?? 0) === 0 && isFetching;

  const swipeHandler = (args: {
    action: MemeSwipeAction;
    data: MemeSwipeableItem | PromoSwipeableItem;
    shownAt: Date;
  }) => {
    switch (args.action) {
      // TODO: Handle bookmark case.
      case 'SCHMOOZE':
      case 'SNOOZE':
        setMemeInteractions((state) => {
          return [
            ...state,
            {
              action: args.action === 'SCHMOOZE' ? 'right' : 'left',
              content_blurhash: args.data.blurhash,
              tags: args.data.tags,
              id: args.data.id,
              meta: args.data.meta,
              score: args.data.score,
              shownAt: args.shownAt,
              content_url: args.data.contentUrl,
              has_audio: false,
              status: args.action === 'SCHMOOZE' ? 'right' : 'left',
              type: 'image',
            },
          ];
        });

        queryClient.setQueryData<SwipeableContentQueryData>(
          QueryKeyGenerator.InviteSwipeableMemes(),
          (oldData) => {
            if (oldData) {
              const contentList = oldData.list;

              if (contentList.length > 0) {
                return {
                  ...oldData,
                  list: contentList.slice(1),
                };
              }
            }
          }
        );

        // mutate({
        //   action: args.action === 'SCHMOOZE' ? 'right' : 'left',
        //   bucket: args.data.bucket,
        //   isPromoItem: args.data.isPromo,
        //   memeId: args.data.id,
        //   meta: args.data.meta,
        //   shownAt: args.shownAt,
        // });
        break;
      case 'SHARE':
        if (!args.data.isPromo) {
          showMemeShareSheet({
            id: args.data.id,
            shareUrl: args.data.shareUrl,
            type: args.data.type,
            screen: 'pre-launch',
          });
        }
        break;
    }
  };
  const progress = memeInteractions.length / (length ?? 1);

  // TODO: Add error fallback
  return (
    <>
      {/* <MatchWidgetVisibilityDetector>
        <Pressable onPress={onMatchWidgetPress}>
          <MatchWidget memeSwipeCount={MemeSwipeCountManager.swipeCount} />
        </Pressable>
      </MatchWidgetVisibilityDetector> */}
      <View style={styles.inviteProgressWrapper}>
        <StyledText variant="b2-m">
          {`Memes will guide you home. Swipe them as you like it.`}
        </StyledText>
        <View
          style={{
            flex: 1,
            // width: '90%',
            flexDirection: 'row',
            alignItems: 'center',
            gap: dimensions[1.5],
          }}
        >
          <ProgressBar progress={progress * 100} />
          <StyledText variant="h3">💗</StyledText>
        </View>
      </View>
      <Show when={!isError}>
        <Show fallback={<MemeLoadingFallback />} when={!isEmptyAndLoading}>
          <CardStack
            hideButtons
            list={dataList}
            onSharePress={showMemeShareSheet}
            onSwipe={swipeHandler}
          />
        </Show>
      </Show>
    </>
  );
};

const ProgressBar = ({ progress }) => {
  const progressAnimation = useSharedValue(0);
  useEffect(() => {
    progressAnimation.value = Math.min(progress, 100);
    // withSpring(Math.min(progress, 100), {
    //   damping: 15,
    // });
  }, [progress, progressAnimation]);

  const progressBarStyle = useAnimatedStyle(() => {
    return {
      opacity: 1,
      width: `${progressAnimation.value}%`,
    };
  });
  return (
    <View style={styles.progressWrapper}>
      <View style={styles.emptyBar} />
      <Animated.View style={[styles.bar, progressBarStyle]} />
    </View>
  );
};
export default InviteMemeSwipeScreen;
