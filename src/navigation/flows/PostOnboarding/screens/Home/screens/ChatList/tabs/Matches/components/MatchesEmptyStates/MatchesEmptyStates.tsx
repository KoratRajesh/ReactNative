import { AnalyticsManager, EventEnum } from '@managers';
import {
  ArrowIcon,
  // ComplimentStrokeIcon,
  Divider,
  // EditIcon,
  PlayIcon,
  PrimaryButton,
  Show,
  StyledText,
  // SupervibeIcon,
  // VerifyIcon,
} from '@components';
// import Carousel, { ICarouselInstance } from 'react-native-reanimated-carousel';
import {
  // ChAICompanionNudgeProps,
  // ChAIForProfileNudgeProps,
  // ChCommonEmptyProps,
  // ChComplimentNudgeProps,
  // ChEditProfileNudgeProps,
  // ChEmptySectionEnum,
  ChFallbackStateProps,
  // ChShortcutNudgeProps,
  // ChVerifyProfileNudgeProps,
  Props,
} from './types';
import { Pressable, View } from 'react-native';
import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import {
  // useAiProfileFeatureStatus,
  useChatUnreadQuery,
  // useFetchAvailableItems,
  useIsMemeExhausted,
  useSchmoozedYouMatchesV2,
  // useShortcutConfigInfo,
  useUserDetailsQuery,
  // useFetchInitData,
  // useInitDataMutation,
} from '@hooks';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigation } from '@react-navigation/native';

import { ChatListScreenNavigationProp } from '../../../../types';
import { ChatRoom } from '@types';
import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import styles from './styles';
import { useRealm } from '@realm/react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// const disablePressStates = new Set([
//   'UNDER_REVIEW',
//   'UNDER_REVIEW__FACE_NOT_MATCH',
//   'UNDER_REVIEW__POSE_NOT_MATCH',
//   'VERIFIED',
// ]);

const MatchesEmptyStates = ({ hasOutreach }: Props) => {
  const { bottom } = useSafeAreaInsets();
  // const carouselRef = useRef<ICarouselInstance>(null);
  // const [index, setIndex] = useState(0);
  const { data: userData } = useUserDetailsQuery();
  /* const { data: purchaseData } = useFetchAvailableItems();

  const isProfileComplete = useMemo(() => {
    return (userData?.profileCompletionPercentage ?? 0) == 100;
  }, [userData?.profileCompletionPercentage]);

  const hasPhoto = useMemo(() => {
    return (
      (userData?.userMedia.filter(
        (media) => media.humanFaceReviewState !== 'PLACEHOLDER'
      ).length ?? 0) > 0
    );
  }, [userData?.userMedia]);

  const isProfileVerified = useMemo(() => {
    return userData?.isProfileVerified ?? false;
  }, [userData?.isProfileVerified]);
  const { aiProfileAssistantAvailable, isAiProfileLifetime } =
    useAiProfileFeatureStatus();
  const isEligibleForAIForProfile = useMemo(() => {
    return aiProfileAssistantAvailable && !isAiProfileLifetime;
  }, [aiProfileAssistantAvailable, isAiProfileLifetime]);*/

  const isFemale = useMemo(() => {
    return userData?.gender === 'Female';
  }, [userData?.gender]);

  // const hasPremium = useMemo(() => {
  //   return purchaseData?.hasPremium ?? false;
  // }, [purchaseData?.hasPremium]);
  // const hasCompliments = useMemo(() => {
  //   return (purchaseData?.itemsAvailable.compliment ?? 0) > 0;
  // }, [purchaseData?.itemsAvailable.compliment]);
  // const hasSuperlike = useMemo(() => {
  //   return (purchaseData?.itemsAvailable.superlike ?? 0) > 0;
  // }, [purchaseData?.itemsAvailable.superlike]);

  // const { isShortcutMatchAvailable } = useShortcutConfigInfo();

  // const isEligibleForShortcut = useMemo(() => {
  //   return (
  //     (purchaseData?.itemsAllocated.shortcutProfile ?? 0) > 0 &&
  //     (purchaseData?.itemsAvailable.shortcutProfile ?? 0) == 0 &&
  //     isShortcutMatchAvailable
  //   );
  // }, [
  //   isShortcutMatchAvailable,
  //   purchaseData?.itemsAllocated.shortcutProfile,
  //   purchaseData?.itemsAvailable.shortcutProfile,
  // ]);
  // const { data: userAppConfig } = useFetchInitData({
  //   select: (data) => data.userAppConfig,
  // });
  // const { mutate: mutateInitData } = useInitDataMutation();
  // const [nudgeCards, setNudgeCards] = useState<ChEmptySectionEnum[]>([]);
  const isConditionsChecked = useRef(false);

  const navigation = useNavigation<ChatListScreenNavigationProp>();
  /*const isFocused = useIsFocused();
  useEffect(() => {
    const hasTriedCompanion = userAppConfig?.hasTriedAiCompanion ?? false;
    const hasClickedCompanionCTA =
      userAppConfig?.hasAiCompanionNudgeCtaClicked ?? false;
    const cards: ChEmptySectionEnum[] = [];
    if (isEligibleForAIForProfile) cards.push('ai_for_profile');
    if (isFemale) {
      if (!isProfileVerified) cards.push('verify yourself');
      if (!isProfileComplete) cards.push('edit profile');
    } else {
      if (!hasPremium && !hasCompliments) cards.push('compliments');
      if (!hasPremium && !hasSuperlike) cards.push('supervibes');
    }
    if (!hasTriedCompanion) {
      const insertIndex = hasClickedCompanionCTA
        ? Math.min(2, cards.length)
        : 0;
      cards.splice(insertIndex, 0, 'ai_companion');
    }
    setNudgeCards(cards.slice(0, 3));
    isConditionsChecked.current = true;
  }, [
    hasCompliments,
    hasPremium,
    hasSuperlike,
    isEligibleForAIForProfile,
    isEligibleForShortcut,
    isFemale,
    isProfileComplete,
    isProfileVerified,
    isFocused,
    userAppConfig?.hasTriedAiCompanion,
    userAppConfig?.hasAiCompanionNudgeCtaClicked,
  ]);

  const imageUrl = useMemo(() => {
    return userData?.userMedia?.[0]?.photoUrl ?? '';
  }, [userData?.userMedia]);

  const onPressVerify = (from: 'button' | 'graphic') => {
    logActionEvent('Verify yourself', {
      from,
      has_schmooze_stories_chatroom: hasOutreach,
    });
    if (!hasPhoto) {
      navigation.navigate('UserProfile', {
        screen: 'UserProfileEdit',
        params: { addPhoto: true },
      });
      return;
    }

    const retryVerificationAfterTs = userData?.retryVerificationAfterTs ?? 0;
    const verificationState = userData?.verificationState ?? 'NA';
    const hasVerified = userData?.hasAnySuccessfulProfileVerification;
    const shouldBlockVerification =
      (retryVerificationAfterTs > Date.now() &&
        ['NA', 'REJECTED__POSE_NOT_MATCH'].includes(verificationState)) ||
      hasVerified ||
      ['REJECTED__POSE_NOT_MATCH', 'REJECTED__FACE_NOT_MATCH'].includes(
        verificationState
      );
    if (shouldBlockVerification || disablePressStates.has(verificationState)) {
      navigation.navigate('UserProfile', {
        screen: 'UserProfileEdit',
        params: {
          scrollToSection: 'verify',
        },
      });
    } else {
      navigation.navigate('ProfileVerification', {
        screen: 'VerificationTodos',
      });
    }
  };

  const onPressEditProfile = useCallback(
    (from: 'button' | 'graphic') => {
      logActionEvent('Edit profile', {
        from,
        has_schmooze_stories_chatroom: hasOutreach,
      });
      navigation.navigate('UserProfile', {
        screen: 'UserProfileEdit',
        params: { incognitoStatus: false, openCompletetionModal: true },
      });
    },
    [hasOutreach, navigation]
  );

  const onPressTryAiCompanion = useCallback(
    (from: 'button' | 'graphic') => {
      logActionEvent('Try AI Companion', {
        from,
        has_schmooze_stories_chatroom: hasOutreach,
      });
      if (!userAppConfig?.hasAiCompanionNudgeCtaClicked) {
        mutateInitData({ hasAiCompanionNudgeCtaClicked: true });
      }
      navigation.navigate('PersonaSelectionScreen', {
        screen: 'PersonaSelectionScreen',
        params: { isRoot: false },
      });
    },
    [
      hasOutreach,
      userAppConfig?.hasAiCompanionNudgeCtaClicked,
      navigation,
      mutateInitData,
    ]
  );

  const onPressUpgrade = useCallback(
    (groupType: 'COMPLIMENT' | 'SUPERLIKE', from: 'button' | 'graphic') => {
      logActionEvent(
        groupType === 'SUPERLIKE' ? 'Get Supervibes' : 'Get Compliments',
        { from, has_schmooze_stories_chatroom: hasOutreach }
      );
      navigation.navigate('Monetization', {
        screen: 'Pricing',
        params: {
          groupType: groupType,
          isSwipeable: true,
          source: 'Empty Chats Tab',
        },
      });
    },
    [hasOutreach, navigation]
  );

  const onPressShortcut = () => {
    logActionEvent('Get shortcut', {
      has_schmooze_stories_chatroom: hasOutreach,
    });
    navigation.navigate('Monetization', {
      screen: 'Pricing',
      params: {
        groupType: 'SHORTCUT_PROFILE',
        isSwipeable: true,
        source: 'Empty Chats Tab',
      },
    });
  };

  const onPressAIForProfile = () => {
    logActionEvent('Get AI for profile', {
      has_schmooze_stories_chatroom: hasOutreach,
    });
    navigation.navigate('Monetization', {
      screen: 'AIPlansScreen',
      params: {
        groupType: 'AI_PROFILE_ASSISTANT',
        isSwipeable: false,
        source: 'Empty Chats Tab',
      },
    });
  };

  const renderInfoCardItem = ({ item }: { item: ChEmptySectionEnum }) => {
    return item === 'ai_companion' ? (
      <AICompanionNudgeView
        onPressTry={(from) => onPressTryAiCompanion(from)}
      />
    ) : item === 'compliments' ? (
      <ComplimentsNudgeView
        onPressUpgrade={(from) => onPressUpgrade('COMPLIMENT', from)}
      />
    ) : item === 'supervibes' ? (
      <SupervibesNudgeView
        onPressUpgrade={(from) => onPressUpgrade('SUPERLIKE', from)}
      />
    ) : item === 'edit profile' ? (
      <EditProfileNudgeView
        imageUrl={imageUrl}
        isFemale={isFemale}
        onPressEditProfile={onPressEditProfile}
      />
    ) : item === 'verify yourself' ? (
      <VerifyProfileNudgeView
        imageUrl={imageUrl}
        isFemale={isFemale}
        onPressVerify={onPressVerify}
      />
    ) : item === 'shortcut' ? (
      <ShortcutNudgeView onPressShortcut={onPressShortcut} />
    ) : item === 'ai_for_profile' ? (
      <AIForProfileNudgeView onPressAIForProfile={onPressAIForProfile} />
    ) : (
      <View />
    );
  };*/

  const onPressSwipeMemes = () => {
    logActionEvent('Swipe memes', {
      has_schmooze_stories_chatroom: hasOutreach,
    });
    navigation.navigate('Home', { screen: 'MemeSwipe' });
  };

  const onPressSeeWhoLikes = () => {
    logActionEvent('See who likes you', {
      has_schmooze_stories_chatroom: hasOutreach,
    });
    navigation.navigate('Home', { screen: 'SchmoozedYou' });
  };

  const logActionEvent = (
    eventName: string,
    properties: Record<string, unknown>
  ) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.ChatsScreenV2,
      eventName: eventName,
      properties: properties,
    });
  };

  /*const logEmptyStateEvent = (cta_shown: string) => {
    if (isFocused) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.ChatsScreenV2,
        eventName: 'Empty state opened',
        properties: {
          has_schmooze_stories_chatroom: hasOutreach,
          cta_shown,
        },
      });
    }
  };

  const prevIndexRef = useRef(-1);
  const onProgressChange = (_: number, absoluteProgress: number) => {
    const rawIndex = carouselRef.current?.getCurrentIndex?.();
    if (rawIndex === undefined || nudgeCards.length === 0) return;
    const currentIndex = rawIndex % nudgeCards.length;
    if (
      absoluteProgress > 0.5 &&
      currentIndex !== undefined &&
      currentIndex !== prevIndexRef.current
    ) {
      prevIndexRef.current = currentIndex;
      setIndex(currentIndex);

      if (currentIndex < nudgeCards.length) {
        const item = nudgeCards[currentIndex];
        if (item === 'edit profile') logEmptyStateEvent('Edit profile');
        if (item === 'compliments') logEmptyStateEvent('Get compliments');
        if (item === 'supervibes') logEmptyStateEvent('Get supervibes');
        if (item === 'verify yourself') logEmptyStateEvent('Verify yourself');
        if (item === 'ai_companion') logEmptyStateEvent('Try for free');
        if (item === 'ai_for_profile') logEmptyStateEvent('Try AI for profile');
      }
    }
  };*/

  return (
    <View
      style={[
        styles.noMatchesWrapper,
        { paddingBottom: 20 + Math.max(bottom, 24) },
      ]}
    >
      <Show when={hasOutreach}>
        <SchmoozeBooHeader />
      </Show>
      {/* <Show
        when={nudgeCards.length > 0} */}
      fallback=
      {
        <FallbackEmptyState
          hasOutreach={hasOutreach}
          isConditionsChecked={isConditionsChecked.current}
          isFemale={isFemale}
          onPressSeeWhoLikes={onPressSeeWhoLikes}
          onPressSwipeMemes={onPressSwipeMemes}
        />
      }
      {/* >
        <View style={styles.cardWrapper}>
          <View style={{ gap: 0, paddingBottom: 12 }}>
            <FastImage
              resizeMode="contain"
              source={require('@assets/images/chat-list-screen/no-chats.webp')}
              style={styles.fallbackIcon}
            />
            <StyledText style={styles.fallbackInfo} variant="b1">
              No matches right now
            </StyledText>
          </View>
          <Carousel
            ref={carouselRef}
            autoPlay={nudgeCards.length > 1}
            autoPlayInterval={5000}
            data={nudgeCards}
            enabled={nudgeCards.length > 1}
            height={290}
            renderItem={renderInfoCardItem}
            width={Dimensions.get('screen').width}
            containerStyle={{
              alignContent: 'center',
              justifyContent: 'center',
              alignItems: 'center',
            }}
            onProgressChange={onProgressChange}
          />
          {nudgeCards?.length > 1 && (
            <View style={styles.bulletsWrap}>
              {nudgeCards.map((item, i) => (
                <View
                  key={item}
                  style={[
                    styles.bullet,
                    {
                      backgroundColor:
                        i === index
                          ? colors.typography.blueDisabled_2
                          : colors.divider.dividerBlueDiv,
                      width: i === index ? 12 : 6,
                    },
                  ]}
                />
              ))}
            </View>
          )}
        </View>
      </Show> */}
      {/* <TouchableOpacity
        style={{
          marginBottom: dimensions[4],
          overflow: 'hidden',
          borderRadius: borderRadii['3xl'],
        }}
        onPress={() =>
          navigation.navigate('PersonaSelectionScreen', {
            screen: 'PersonaSelectionScreen',
            params: { isRoot: false },
          })
        }
      >
        <LinearGradient
          colors={['#0F679E', '#094971', '#04314E']}
          end={{ x: 1, y: 0 }}
          start={{ x: 0, y: 0 }}
          style={{
            borderRadius: borderRadii['3xl'],
            flexDirection: 'row',
            gap: dimensions[2],
            alignItems: 'center',
          }}
        >
          <FastImage
            resizeMode={'contain'}
            source={require('@images/ai-bot-screen/ai-companion-men.webp')}
            style={{ width: 113, height: 60, marginLeft: dimensions[2] }}
          />
          <StyledText
            variant="h4"
            style={{
              color: colors.typography.typoWhite,
              padding: dimensions[2],
              flexShrink: 1,
            }}
          >
            Talk with AI Companion
          </StyledText>
        </LinearGradient>
      </TouchableOpacity> */}
    </View>
  );
};

const SchmoozeBooHeader = () => {
  const navigation = useNavigation<ChatListScreenNavigationProp>();
  const realm = useRealm();
  const [chatrooms, setChatrooms] = useState([] as ChatRoom[]);
  const [lastMsg, setLastMsg] = useState('');
  const [mediaUrl, setMediaUrl] = useState<string | null>(null);

  const { data: unreadData } = useChatUnreadQuery();
  const [isUnread, setIsUnread] = useState(false);
  useEffect(() => {
    if (unreadData) setIsUnread(unreadData?.isBooUnread ?? false);
  }, [unreadData]);
  useEffect(() => {
    const messageObject = realm.objects('Chatroom');
    const filteredObjects = messageObject.filtered(
      'type IN $0 AND isArchived != true AND isDeleted != true',
      ['OUTREACH']
    );

    setChatrooms(
      filteredObjects.map((m) => JSON.parse(m.chatroom as string)) as ChatRoom[]
    );
    filteredObjects.addListener((collection) => {
      setChatrooms(
        collection.map((m) => JSON.parse(m.chatroom as string)) as ChatRoom[]
      );
    });
    return () => {
      filteredObjects.removeAllListeners();
    };
  }, [realm]);

  useEffect(() => {
    const chatRoom = chatrooms.length > 0 ? chatrooms[0] : undefined;
    const content = chatRoom ? chatRoom.lastMessageDetails?.content : undefined;
    if (content) {
      if (typeof content === 'string') {
        setLastMsg(content);
      } else if (Array.isArray(content) && content.length > 0) {
        const media = content[0];
        const caption = media?.caption?.trim();
        setLastMsg(caption ?? '');
        if (media?.type === 'image' || media?.type === 'video') {
          setMediaUrl(media?.thumbnailUrl ?? media?.url ?? '');
        }
      }
    }
  }, [chatrooms]);

  const onPress = () => {
    const chatroomId =
      chatrooms.length > 0 ? chatrooms[0]?.chatRoomId ?? '' : '';
    const lastMessage =
      chatrooms.length > 0 ? chatrooms[0]?.lastMessageDetails : undefined;
    navigation.navigate('ChatMessages', {
      screen: 'NonCSChatMessagesList',
      params: {
        chatRoomId: chatroomId,
        lastMessage: lastMessage,
      },
    });
  };

  return (
    <Pressable style={styles.topSectionWrap} onPress={onPress}>
      <LinearGradient
        colors={['#DEEDF7', '#DBEEFC']}
        style={styles.topSectionBg}
      />
      <View style={{ alignItems: 'center', justifyContent: 'center' }}>
        <FastImage
          resizeMode="contain"
          style={styles.matchesIcon}
          source={
            mediaUrl
              ? { uri: mediaUrl }
              : require('@assets/images/chat-list-screen/placeholder_IG.webp')
          }
        />
        <View style={{ position: 'absolute' }}>
          <PlayIcon color={colors.common.white} size={16} />
        </View>
        <Show when={isUnread}>
          <View style={styles.redDotWrap}>
            <View style={styles.redDotInside} />
          </View>
        </Show>
      </View>
      <View style={{ flex: 1 }}>
        <StyledText style={styles.topSectionTitle} variant="h4">
          Schmooze Stories
        </StyledText>
        <StyledText
          numberOfLines={1}
          style={styles.topSectionInfo}
          variant="b2-m"
        >
          {lastMsg}
        </StyledText>
      </View>
    </Pressable>
  );
};

/*const AICompanionNudgeView = ({ onPressTry }: ChAICompanionNudgeProps) => {
  return (
    <CommonEmptyCard
      title={'Choose your AI companion. It’s a judgment-free zone.'}
      button={
        <PrimaryButton
          borderWidth={0}
          icon={<VerifyIcon />}
          label="Try for free"
          size="md"
          onPress={() => onPressTry('button')}
        />
      }
      header={
        <View style={styles.nudgeMaskWrap}>
          <FastImage
            resizeMode="contain"
            source={require('@images/schmoozed-you-matches-screen/ai-companion.webp')}
            style={styles.nudgeImage}
          />
          <Pressable
            style={styles.overlayButton}
            onPress={() => onPressTry('graphic')}
          />
        </View>
      }
    />
  );
};

const VerifyProfileNudgeView = ({
  isFemale,
  imageUrl,
  onPressVerify,
}: ChVerifyProfileNudgeProps) => {
  return (
    <CommonEmptyCard
      button={
        <PrimaryButton
          borderWidth={0}
          icon={<VerifyIcon />}
          label="Verify yourself"
          size="md"
          onPress={() => onPressVerify('button')}
        />
      }
      header={
        <View style={styles.nudgeMaskWrap}>
          <FastImage
            resizeMode="cover"
            source={{ uri: imageUrl }}
            style={styles.nudgeImageMask}
          />
          <FastImage
            resizeMode="contain"
            source={require('@images/schmoozed-you-matches-screen/verification-empty.webp')}
            style={styles.nudgeImage}
          />
          <Pressable
            style={styles.overlayButton}
            onPress={() => onPressVerify('graphic')}
          />
        </View>
      }
      title={
        isFemale
          ? 'Psst...wanna get quality matches? Try verifying your profile. '
          : 'Having a verified profile helps you build trust and get more likes'
      }
    />
  );
};

const EditProfileNudgeView = ({
  isFemale,
  imageUrl,
  onPressEditProfile,
}: ChEditProfileNudgeProps) => {
  const { data } = useUserDetailsQuery();
  const hasPhoto =
    (data?.userMedia.filter(
      (media) => media.humanFaceReviewState !== 'PLACEHOLDER'
    ).length ?? 0) > 0;
  return (
    <CommonEmptyCard
      button={
        <PrimaryButton
          borderWidth={0}
          icon={<EditIcon color={colors.common.white} size={12} />}
          label="Edit profile"
          size="md"
          onPress={() => onPressEditProfile('button')}
        />
      }
      header={
        <View style={styles.nudgeMaskWrap}>
          <FastImage
            resizeMode="cover"
            source={{ uri: imageUrl }}
            style={styles.nudgeImageMask}
          />
          <FastImage
            resizeMode="contain"
            source={require('@images/schmoozed-you-matches-screen/edit-profile-empty.webp')}
            style={styles.nudgeImage}
          />
          <Pressable
            style={styles.overlayButton}
            onPress={() => onPressEditProfile('graphic')}
          />
        </View>
      }
      title={
        !hasPhoto
          ? 'You’re not visible yet. Finish your profile to start showing up'
          : isFemale
          ? 'Catch the attention of quality matches! Add more than just photos.'
          : 'Complete your profile to boost your match chances'
      }
    />
  );
};

const ComplimentsNudgeView = ({ onPressUpgrade }: ChComplimentNudgeProps) => {
  return (
    <CommonEmptyCard
      title="Compliment her and stand out amongst her matches"
      button={
        <PrimaryButton
          borderWidth={0}
          icon={<ComplimentStrokeIcon size={16} />}
          label="Get compliments"
          size="md"
          onPress={() => onPressUpgrade('button')}
        />
      }
      header={
        <View>
          <FastImage
            resizeMode="contain"
            source={require('@images/schmoozed-you-matches-screen/compliment-empty.webp')}
            style={styles.nudgeImage}
          />
          <Pressable
            style={[styles.overlayButton, { aspectRatio: 1.3 }]}
            onPress={() => onPressUpgrade('graphic')}
          />
        </View>
      }
    />
  );
};

const SupervibesNudgeView = ({ onPressUpgrade }: ChComplimentNudgeProps) => {
  return (
    <CommonEmptyCard
      title="Want to be noticed? Send them a Supervibe to be the first like they see."
      button={
        <PrimaryButton
          borderWidth={0}
          label="Get Supervibes"
          size="md"
          icon={
            <View style={{ top: 1 }}>
              <SupervibeIcon />
            </View>
          }
          onPress={() => onPressUpgrade('button')}
        />
      }
      header={
        <View>
          <FastImage
            resizeMode="contain"
            source={require('@images/schmoozed-you-matches-screen/supervibe-empty.webp')}
            style={styles.nudgeImage}
          />
          <Pressable
            style={styles.overlayButton}
            onPress={() => onPressUpgrade('graphic')}
          />
        </View>
      }
    />
  );
};

const ShortcutNudgeView = ({ onPressShortcut }: ChShortcutNudgeProps) => {
  return (
    <CommonEmptyCard
      title="Your vibe match could be in the next Shortcut batch"
      button={
        <PrimaryButton
          borderWidth={0}
          label="Get shortcut"
          size="md"
          icon={
            <FastImage
              source={require('@images/common/shortcut-white.webp')}
              style={{
                width: 16,
                height: 16,
              }}
            />
          }
          onPress={onPressShortcut}
        />
      }
      header={
        <View>
          <FastImage
            resizeMode="contain"
            source={require('@images/schmoozed-you-matches-screen/shortcut-empty.webp')}
            style={styles.nudgeImage}
          />
          <Pressable style={styles.overlayButton} onPress={onPressShortcut} />
        </View>
      }
    />
  );
};

const AIForProfileNudgeView = ({
  onPressAIForProfile,
}: ChAIForProfileNudgeProps) => {
  const { data: gender } = useUserDetailsQuery({
    select: (data) => data.gender,
  });
  const isMale = gender === 'Male';
  const imageSource = isMale
    ? require('@images/schmoozed-you-matches-screen/ai_for_profile_empty_men.webp')
    : require('@images/schmoozed-you-matches-screen/ai_for_profile_empty_women.webp');
  return (
    <CommonEmptyCard
      title="Dating Coach will improve in your bio & photos"
      button={
        <PrimaryButton
          borderWidth={0}
          label="Try AI for profile "
          size="md"
          onPress={onPressAIForProfile}
        />
      }
      header={
        <View>
          <FastImage
            resizeMode="contain"
            source={imageSource}
            style={styles.nudgeImage}
          />
          <Pressable
            style={styles.overlayButton}
            onPress={onPressAIForProfile}
          />
        </View>
      }
    />
  );
};*/

const FallbackEmptyState = ({
  isFemale,
  onPressSwipeMemes,
  onPressSeeWhoLikes,
  hasOutreach,
  isConditionsChecked,
}: ChFallbackStateProps) => {
  const isMemeExhausted = useIsMemeExhausted();
  const showSwipeMemes = !isMemeExhausted;

  const { data: schmoozedYouList } = useSchmoozedYouMatchesV2();

  const images = useMemo(() => {
    if (!schmoozedYouList) return [];
    return schmoozedYouList?.bucketedSyMatches?.flatMap((bucket) =>
      bucket?.matches?.map((match) => {
        return match?.otherUserProfile?.profilePhotoUrl ?? '';
      })
    );
  }, [schmoozedYouList]);

  const userPhotos = useMemo(() => {
    return images.slice(0, 3).map((photo, index) => {
      return (
        <FastImage
          key={photo}
          source={{ uri: photo }}
          style={{
            aspectRatio: 1,
            borderRadius: borderRadii.full,
            borderWidth: borderWidths.thickest,
            height: index === 1 ? dimensions[13] : dimensions[10],
            borderColor: colors.primary.blueShadesBlue_10,
            transform: [{ translateX: -index * dimensions[2.5] }],
          }}
        />
      );
    });
  }, [images]);

  useEffect(() => {
    if (isConditionsChecked) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.ChatsScreenV2,
        eventName: 'Empty state opened',
        properties: {
          has_schmooze_stories_chatroom: hasOutreach,
          cta_shown:
            images.length > 2
              ? 'See who likes you'
              : showSwipeMemes
              ? 'Swipe memes'
              : 'none',
        },
      });
    }
  }, [hasOutreach, images.length, isConditionsChecked, showSwipeMemes]);

  return (
    <View style={styles.fallbackWrap}>
      <View style={{ gap: 12 }}>
        <FastImage
          resizeMode="contain"
          source={require('@assets/images/chat-list-screen/no-chats.webp')}
          style={styles.fallbackIcon}
        />
        <StyledText style={styles.fallbackInfo} variant="b1">
          No matches right now
        </StyledText>
      </View>
      <Show
        when={images.length > 2}
        fallback={
          <Show when={showSwipeMemes}>
            <View style={{ gap: 20, alignItems: 'center' }}>
              <FastImage
                resizeMode="contain"
                source={require('@images/match-recommendation-screen/heart-divider-blue.webp')}
                style={styles.heartDivider}
              />
              <StyledText style={styles.fallbackMemeSwipeInfo} variant="b1-m">
                {isFemale
                  ? `Every meme swipe helps us find better profiles to match your vibe  `
                  : `Keep swiping memes to get a match and chat with them here`}
              </StyledText>
              <PrimaryButton
                borderWidth={0}
                label="Swipe memes"
                size="md"
                onPress={onPressSwipeMemes}
              />
            </View>
          </Show>
        }
      >
        <Pressable
          style={{ backgroundColor: colors.common.white, borderRadius: 20 }}
          onPress={onPressSeeWhoLikes}
        >
          <View
            style={{
              gap: 12,
              padding: 12,
              alignItems: 'center',
            }}
          >
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                left: 10,
              }}
            >
              {userPhotos}
            </View>
            <StyledText style={styles.fallbackMemeSwipeInfo} variant="b2-m">
              Check your likes in ‘Schmoozed you ❤️’ to find a match you vibe
              with.
            </StyledText>
          </View>
          <Divider color={colors.divider.dividerWhiteDiv} />
          <View>
            <View
              style={{
                height: 40,
                alignItems: 'center',
                justifyContent: 'center',
                flexDirection: 'row',
                gap: 4,
              }}
            >
              <StyledText
                style={{ color: colors.primary.yaleBlue }}
                variant="b2-m"
              >
                See who likes you
              </StyledText>
              <ArrowIcon color={colors.primary.yaleBlue} size={12} />
            </View>
          </View>
        </Pressable>
      </Show>
    </View>
  );
};

/*const CommonEmptyCard = ({ title, header, button }: ChCommonEmptyProps) => {
  return (
    <View style={styles.emptyCardWrap}>
      {header}
      <View style={styles.emptyCardInside}>
        <View
          style={{
            justifyContent: 'center',
          }}
        >
          <StyledText style={styles.emptyCardTitle} variant="b2-m">
            {title}
          </StyledText>
        </View>
        {button}
      </View>
    </View>
  );
};*/

export default MatchesEmptyStates;
