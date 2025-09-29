import { AnalyticsManager, EventEnum } from '@managers';
import {
  ArrowIcon,
  ComplimentStrokeIcon,
  Divider,
  EditIcon,
  PlayIcon,
  PrimaryButton,
  ProfileBoostIcon,
  Show,
  StyledText,
  SupervibeIcon,
  VerifyIcon,
} from '@components';
import Carousel, { ICarouselInstance } from 'react-native-reanimated-carousel';
import {
  ChBoostProfileNudgeProps,
  ChCommonEmptyProps,
  ChComplimentNudgeProps,
  ChEditProfileNudgeProps,
  ChEmptySectionEnum,
  ChFallbackStateProps,
  ChVerifyProfileNudgeProps,
  Props,
} from './types';
import { ChatRoom, PurchasableGroupTypes } from '@types';
import { Dimensions, Modal, Pressable, View } from 'react-native';
import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  useFetchAvailableItems,
  useIsMemeExhausted,
  useProfileBoostQuery,
  useSchmoozedYouMatchesV2,
  useUserDetailsQuery,
} from '@hooks';
import { useIsFocused, useNavigation } from '@react-navigation/native';

import { ChatListScreenNavigationProp } from '../../../../types';
import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import { PaymentInvoiceModal } from '@navigation/flows/PostOnboarding/components';
import styles from './styles';
import { useRealm } from '@realm/react';

const disablePressStates = new Set([
  'UNDER_REVIEW',
  'UNDER_REVIEW__FACE_NOT_MATCH',
  'UNDER_REVIEW__POSE_NOT_MATCH',
  'VERIFIED',
]);

const MatchesEmptyStates = ({ hasOutreach }: Props) => {
  const carouselRef = useRef<ICarouselInstance>(null);
  const [index, setIndex] = useState(0);
  const { data: userData } = useUserDetailsQuery();
  const { data: purchaseData } = useFetchAvailableItems();

  const isProfileComplete = useMemo(() => {
    return (userData?.profileCompletionPercentage ?? 0) == 100;
  }, [userData?.profileCompletionPercentage]);

  const isProfileVerified = useMemo(() => {
    return userData?.isProfileVerified ?? false;
  }, [userData?.isProfileVerified]);

  const isFemale = useMemo(() => {
    return userData?.gender === 'Female';
  }, [userData?.gender]);

  const hasPremium = useMemo(() => {
    return purchaseData?.hasPremium ?? false;
  }, [purchaseData?.hasPremium]);
  const hasCompliments = useMemo(() => {
    return (purchaseData?.itemsAvailable.compliment ?? 0) > 0;
  }, [purchaseData?.itemsAvailable.compliment]);
  const hasSuperlike = useMemo(() => {
    return (purchaseData?.itemsAvailable.superlike ?? 0) > 0;
  }, [purchaseData?.itemsAvailable.superlike]);

  const hasBoostProfile = useMemo(() => {
    return (purchaseData?.itemsAvailable.boostProfile ?? 0) > 0;
  }, [purchaseData?.itemsAvailable.boostProfile]);

  const { data: profileBoostData } = useProfileBoostQuery({});
  const isProfileBoostActive =
    profileBoostData && profileBoostData.profileBoostEndTs > Date.now();

  const [nudgeCards, setNudgeCards] = useState<ChEmptySectionEnum[]>([]);
  const isConditionsChecked = useRef(false);

  const [type, setType] = useState<PurchasableGroupTypes | ''>('');
  const [invoiceTitle, setInvoiceTitle] = useState('');
  const [isInvoiceModalVisible, setIsInvoiceModalVisible] = useState(false);

  const onPaymentSuccess = (
    type: PurchasableGroupTypes | '',
    label: string,
    ifDidBuySomething: boolean
  ) => {
    if (ifDidBuySomething) {
      setType(type);
      setInvoiceTitle(label);
      setIsInvoiceModalVisible(true);
    }
  };

  const navigation = useNavigation<ChatListScreenNavigationProp>();

  useEffect(() => {
    const cards: ChEmptySectionEnum[] = [];
    if (isFemale) {
      if (!isProfileComplete) cards.push('edit profile');
      if (!isProfileVerified) cards.push('verify yourself');
    } else {
      if (!hasPremium && !hasCompliments) cards.push('compliments');
      if (!hasPremium && !hasSuperlike) cards.push('supervibes');
      if (!isProfileVerified) cards.push('verify yourself');
      if (!isProfileComplete) cards.push('edit profile');
      if (!hasBoostProfile) cards.push('boost profile');
    }
    setNudgeCards(cards.slice(0, 3));
    isConditionsChecked.current = true;
  }, [
    hasBoostProfile,
    hasCompliments,
    hasPremium,
    hasSuperlike,
    isFemale,
    isProfileComplete,
    isProfileVerified,
  ]);

  const imageUrl = useMemo(() => {
    return userData?.userMedia?.[0]?.photoUrl ?? '';
  }, [userData?.userMedia]);

  const onPressVerify = (from: 'button' | 'graphic') => {
    logActionEvent('Verify yourself', {
      from,
      has_schmooze_stories_chatroom: hasOutreach,
    });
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

  const onPressUpgrade = useCallback(
    (
      groupType: 'COMPLIMENT' | 'SUPERLIKE' | 'BOOST_PROFILE',
      from: 'button' | 'graphic'
    ) => {
      logActionEvent(
        groupType === 'SUPERLIKE'
          ? 'Get Supervibes'
          : groupType === 'COMPLIMENT'
          ? 'Get Compliments'
          : 'Boost profile',
        { from, has_schmooze_stories_chatroom: hasOutreach }
      );
      navigation.navigate('Monetization', {
        screen: 'Pricing',
        params: {
          groupType: groupType,
          isSwipeable: true,
          onSuccess: onPaymentSuccess,
          source: 'Empty Chats Tab',
        },
      });
    },
    [hasOutreach, navigation]
  );

  const renderInfoCardItem = ({ item }: { item: ChEmptySectionEnum }) => {
    return item === 'compliments' ? (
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
    ) : item === 'boost profile' ? (
      <BoostProfileNudgeView
        onPressBoostProfile={(from) => onPressUpgrade('BOOST_PROFILE', from)}
      />
    ) : (
      <View />
    );
  };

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

  const isFocused = useIsFocused();
  const logEmptyStateEvent = (cta_shown: string) => {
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
  const onProgressChange = (_, absoluteProgress: number) => {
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
      }
    }
  };

  return (
    <>
      <View style={styles.noMatchesWrapper}>
        <Show
          fallback={hasOutreach ? <SchmoozeBooHeader /> : null}
          when={hasBoostProfile}
        >
          {hasBoostProfile && !isProfileBoostActive ? (
            <BoostProfileInfoCard
              onClickBoost={() => {
                navigation.navigate('UserProfile', {
                  screen: 'UserProfileOverview',
                  params: {
                    openBoostProfile: true,
                  },
                });
              }}
            />
          ) : hasOutreach ? (
            <SchmoozeBooHeader />
          ) : null}
        </Show>
        <Show
          when={nudgeCards.length > 0}
          fallback={
            <FallbackEmptyState
              hasOutreach={hasOutreach}
              isConditionsChecked={isConditionsChecked.current}
              isFemale={isFemale}
              onPressSeeWhoLikes={onPressSeeWhoLikes}
              onPressSwipeMemes={onPressSwipeMemes}
            />
          }
        >
          <View style={styles.cardWrapper}>
            <Carousel
              ref={carouselRef}
              autoPlay={nudgeCards.length > 1}
              autoPlayInterval={5000}
              data={nudgeCards}
              enabled={nudgeCards.length > 1}
              height={264}
              renderItem={renderInfoCardItem}
              width={Dimensions.get('screen').width - 40}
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
                            ? colors.primary.yaleBlue
                            : colors.typography.vampireBlack,
                        opacity: i === index ? 1 : 0.2,
                        width: i === index ? 6 : 4,
                      },
                    ]}
                  />
                ))}
              </View>
            )}
          </View>
        </Show>
      </View>
      <Modal transparent animationType="fade" visible={isInvoiceModalVisible}>
        <PaymentInvoiceModal
          title={invoiceTitle}
          type={type}
          onClose={() => setIsInvoiceModalVisible(false)}
        />
      </Modal>
    </>
  );
};

const SchmoozeBooHeader = () => {
  const navigation = useNavigation<ChatListScreenNavigationProp>();
  const realm = useRealm();
  const [chatrooms, setChatrooms] = useState([] as ChatRoom[]);
  const [lastMsg, setLastMsg] = useState('');
  const [mediaUrl, setMediaUrl] = useState<string | null>(null);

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

const VerifyProfileNudgeView = ({
  isFemale,
  imageUrl,
  onPressVerify,
}: ChVerifyProfileNudgeProps) => {
  return (
    <CommonEmptyCard
      button={
        <PrimaryButton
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
  return (
    <CommonEmptyCard
      button={
        <PrimaryButton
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
            source={require('@images/schmoozed-you-matches-screen/completion-empty.webp')}
            style={styles.nudgeImage}
          />
          <Pressable
            style={styles.overlayButton}
            onPress={() => onPressEditProfile('graphic')}
          />
        </View>
      }
      title={
        isFemale
          ? 'Catch the attention of quality matches! Add more than just photos.'
          : 'Complete your profile to boost your match chances'
      }
    />
  );
};

const ComplimentsNudgeView = ({ onPressUpgrade }: ChComplimentNudgeProps) => {
  return (
    <CommonEmptyCard
      title="Compliment their profile for higher chances of getting Schmoozed back"
      button={
        <PrimaryButton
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

const BoostProfileNudgeView = ({
  onPressBoostProfile,
}: ChBoostProfileNudgeProps) => {
  return (
    <CommonEmptyCard
      title="Boost to get more Visibility → Likes → Matches"
      button={
        <PrimaryButton
          icon={<ProfileBoostIcon />}
          label="Boost profile"
          size="md"
          onPress={() => onPressBoostProfile('button')}
        />
      }
      header={
        <View>
          <FastImage
            resizeMode="contain"
            source={require('@images/schmoozed-you-matches-screen/profile-boost-empty.webp')}
            style={styles.nudgeImage}
          />
          <Pressable
            style={styles.overlayButton}
            onPress={() => onPressBoostProfile('graphic')}
          />
        </View>
      }
    />
  );
};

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
        return match?.otherUserProfile?.userMedia[0]?.photoUrl ?? '';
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

const CommonEmptyCard = ({ title, header, button }: ChCommonEmptyProps) => {
  return (
    <View style={styles.emptyCardWrap}>
      {header}
      <View style={styles.emptyCardInside}>
        <View
          style={{
            flex: 1,
            justifyContent: 'center',
          }}
        >
          <StyledText style={styles.emptyCardTitle}>{title}</StyledText>
        </View>
        {button}
      </View>
    </View>
  );
};

const BoostProfileInfoCard = ({
  onClickBoost,
}: {
  onClickBoost: () => void;
}) => {
  const { data: profileBoostData } = useProfileBoostQuery({});
  const { data: profilePhoto } = useUserDetailsQuery({
    select: (data) => data.userMedia[0].photoUrl,
  });
  const isProfileBoostActive =
    profileBoostData && profileBoostData.profileBoostEndTs > Date.now();
  const [timeLeft, setTimeLeft] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      if (profileBoostData?.profileBoostEndTs && isProfileBoostActive) {
        setTimeLeft(profileBoostData?.profileBoostEndTs - Date.now());
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [isProfileBoostActive, profileBoostData]);
  (profileBoostData && profileBoostData.profileBoostEndTs - Date.now()) ?? 0;
  const timeLeftInMinutes = Math.floor(timeLeft / 1000 / 60);

  return (
    <Pressable
      style={{
        flexDirection: 'row',
        backgroundColor: colors.primary.blueShadesBlue_0,
        padding: 8,
        alignItems: 'center',
        // flex: 1,
        borderRadius: 16,
      }}
      onPress={onClickBoost}
    >
      <FastImage
        source={{ uri: profilePhoto }}
        style={{
          height: 40,
          width: 40,
          borderRadius: 20,
        }}
      />
      <FastImage
        source={require('@images/profile-boost/profile-boost-icon.webp')}
        style={{
          height: 40,
          width: 40,
          borderWidth: 1.2,
          left: -8,
          borderColor: colors.primary.blueShadesBlue_0,
        }}
      />
      <StyledText
        variant="b2-m"
        style={{
          flex: 1,
          color: colors.background.arcticBlue,
        }}
      >
        {isProfileBoostActive
          ? 'Profile Boost activated'
          : 'Boost now to get started.'}
      </StyledText>

      <Pressable
        style={{
          backgroundColor: isProfileBoostActive
            ? colors.greenShades.gShadesGreen_9
            : colors.background.tidalGreen,
          borderRadius: 16,
        }}
        onPress={onClickBoost}
      >
        <StyledText
          variant="b2-m"
          style={{
            color: colors.primary.yaleBlue,
            paddingHorizontal: 8,
            paddingVertical: 4,
          }}
        >
          {isProfileBoostActive ? `⌛ ${timeLeftInMinutes}m` : 'Boost now'}
        </StyledText>
      </Pressable>
    </Pressable>
  );
};

export default MatchesEmptyStates;
