import { Dimensions, Modal, Pressable, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import {
  ComplimentStrokeIcon,
  EditIcon,
  PlayIcon,
  PrimaryButton,
  Show,
  StyledText,
  SupervibeIcon,
  VerifyIcon,
} from '@components';
import styles from './styles';
import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  useFetchAvailableItems,
  useIsMemeExhausted,
  // useSchmoozedYouMatchesV2,
  useUserDetailsQuery,
} from '@hooks';
import Carousel, { ICarouselInstance } from 'react-native-reanimated-carousel';
import { colors } from '@foundation';
import {
  ChCommonEmptyProps,
  ChEditProfileNudgeProps,
  ChComplimentNudgeProps,
  ChVerifyProfileNudgeProps,
  ChEmptySectionEnum,
  ChFallbackStateProps,
  Props,
} from './types';
import { useNavigation } from '@react-navigation/native';
import { ChatRoom, PurchasableGroupTypes } from '@types';
import { PaymentInvoiceModal } from '@navigation/flows/PostOnboarding/components';
import { ChatListScreenNavigationProp } from '../../../../types';
import { useRealm } from '@realm/react';

const MatchesEmptyStates = ({ hasOutreach }: Props) => {
  const carouselRef = useRef<ICarouselInstance>(null);
  const [index, setIndex] = useState(0);
  const { data: userData } = useUserDetailsQuery();
  const { data: purchaseData } = useFetchAvailableItems();

  const hasPremium = purchaseData?.hasPremium ?? false;
  const isProfileComplete = (userData?.profileCompletionPercentage ?? 0) == 100;
  const isProfileVerified = userData?.isProfileVerified ?? false;
  const isFemale = userData?.gender === 'Female';
  const hasCompliments = purchaseData?.itemsAvailable.compliment ?? 0;
  const hasSuperlike = purchaseData?.itemsAvailable.superlike ?? 0;

  const [nudgeCards, setNudgeCards] = useState<ChEmptySectionEnum[]>([]);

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
      if (!isProfileVerified) cards.push('verify yourself');
      if (!isProfileComplete) cards.push('edit profile');
    } else {
      if (!hasPremium && hasCompliments === 0) cards.push('compliments');
      if (!hasPremium && hasSuperlike === 0) cards.push('supervibes');
      if (!isProfileVerified) cards.push('verify yourself');
      if (!isProfileComplete) cards.push('edit profile');
    }
    setNudgeCards(cards);
  }, [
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

  const onPressVerify = () => {
    const retryVerificationAfterTs = userData?.retryVerificationAfterTs ?? 0;
    const verificationState = userData?.verificationState ?? '';
    const hasVerified = userData?.hasAnySuccessfulProfileVerification;
    const shouldBlockVerification =
      (retryVerificationAfterTs > Date.now() &&
        ['NA', 'REJECTED__POSE_NOT_MATCH'].includes(verificationState)) ||
      hasVerified ||
      ['REJECTED__POSE_NOT_MATCH', 'REJECTED__FACE_NOT_MATCH'].includes(
        verificationState
      );
    if (shouldBlockVerification) {
      navigation.navigate('UserProfile', {
        screen: 'UserProfileEdit',
        params: {
          scrollToSection: 'verify',
        },
      });
    } else {
      if (userData?.verificationState === 'REJECTED') {
        // AnalyticsManager.logEvent({
        //   eventType: EventEnum.EditProfile,
        //   eventName: 'Retry Verification Button',
        // });
      } else {
        // AnalyticsManager.logEvent({
        //   eventType: EventEnum.EditProfile,
        //   eventName: 'Verify Profile Button',
        // });
      }
      navigation.navigate('ProfileVerification', {
        screen: 'VerificationTodos',
      });
    }
  };

  const onPressEditProfile = useCallback(() => {
    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.SchmoozedYouScreen,
    //   eventName: 'Update profile',
    // });
    navigation.navigate('UserProfile', {
      screen: 'UserProfileEdit',
      params: { incognitoStatus: false, openCompletetionModal: true },
    });
  }, [navigation]);

  const onPressUpgrade = useCallback(() => {
    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.SchmoozedYouScreen,
    //   eventName: 'Premium',
    // });
    navigation.navigate('Monetization', {
      screen: 'Pricing',
      params: {
        groupType: 'ALL',
        isSwipeable: true,
        onSuccess: onPaymentSuccess,
        source: 'Empty Schmoozed You Tab',
      },
    });
  }, [navigation]);

  const renderInfoCardItem = ({ item }: { item: ChEmptySectionEnum }) => {
    return item === 'compliments' ? (
      <ComplimentsNudgeView onPressUpgrade={onPressUpgrade} />
    ) : item === 'supervibes' ? (
      <SupervibesNudgeView onPressUpgrade={onPressUpgrade} />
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
    ) : (
      <View />
    );
  };

  const onPressSwipeMemes = () => {
    navigation.navigate('Home', { screen: 'MemeSwipe' });
  };

  return (
    <>
      <View style={styles.noMatchesWrapper}>
        <Show when={hasOutreach}>
          <SchmoozeBooHeader />
        </Show>
        <Show
          when={nudgeCards.length > 0}
          fallback={
            <FallbackEmptyState
              isFemale={isFemale}
              onPressSwipeMemes={onPressSwipeMemes}
            />
          }
        >
          <View style={styles.cardWrapper}>
            <Carousel
              ref={carouselRef}
              autoPlay={nudgeCards.length > 1}
              autoPlayInterval={5000}
              data={nudgeCards.slice(0, 3)}
              enabled={nudgeCards.length > 1}
              height={300}
              renderItem={renderInfoCardItem}
              width={Dimensions.get('screen').width - 40}
              onSnapToItem={(index) => setIndex(index)}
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
                          i != index
                            ? colors.typography.vampireBlack
                            : colors.primary.yaleBlue,
                        opacity: i != index ? 0.2 : 1,
                        width: i != index ? 4 : 6,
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
          Schmooze Boo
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
          onPress={onPressVerify}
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
          onPress={onPressEditProfile}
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
        </View>
      }
      title={
        isFemale
          ? 'Catch the attention of quality matches! Add more than just photos'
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
          onPress={onPressUpgrade}
        />
      }
      header={
        <FastImage
          resizeMode="contain"
          source={require('@images/schmoozed-you-matches-screen/compliment-empty.webp')}
          style={styles.nudgeImage}
        />
      }
    />
  );
};

const SupervibesNudgeView = ({ onPressUpgrade }: ChComplimentNudgeProps) => {
  return (
    <CommonEmptyCard
      title="Want to be noticed? 🎯 Send them a Supervibe to be the first like they see."
      button={
        <PrimaryButton
          icon={<SupervibeIcon />}
          label="Get Supervibes"
          size="md"
          onPress={onPressUpgrade}
        />
      }
      header={
        <FastImage
          resizeMode="contain"
          source={require('@images/schmoozed-you-matches-screen/supervibe-empty.webp')}
          style={styles.nudgeImage}
        />
      }
    />
  );
};

const FallbackEmptyState = ({
  isFemale,
  onPressSwipeMemes,
}: ChFallbackStateProps) => {
  const isMemeExhausted = useIsMemeExhausted();
  const showSwipeMemes = isFemale && !isMemeExhausted;

  return (
    <View style={styles.fallbackWrap}>
      <FastImage
        resizeMode="contain"
        source={require('@assets/images/chat-list-screen/no-chats.webp')}
        style={styles.fallbackIcon}
      />
      <StyledText style={styles.fallbackInfo} variant="b1">
        No matches right now
      </StyledText>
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
    </View>
  );
};

const CommonEmptyCard = ({ title, header, button }: ChCommonEmptyProps) => {
  return (
    <View style={styles.emptyCardWrap}>
      {header}
      <View style={styles.emptyCardInside}>
        <StyledText style={styles.emptyCardTitle}>{title}</StyledText>
        {button}
      </View>
    </View>
  );
};

/*
const SchmoozedUsersRow = () => {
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
    return images.map((photo, index) => {
      return (
        <FastImage
          key={index}
          source={{ uri: photo }}
          style={{
            aspectRatio: 1,
            borderRadius: borderRadii.full,
            borderWidth: borderWidths.normal,
            height: dimensions[5],
            borderColor: colors.primary.blueShadesBlue_10,
            transform: [{ translateX: -index * dimensions[1] }],
          }}
        />
      );
    });
  }, [images]);

  if (images.length === 0) return null;

  return (
    <View style={{ backgroundColor: colors.common.white, borderRadius: 20 }}>
      <View
        style={{
          gap: 12,
          padding: 12,
          alignItems: 'center',
        }}
      >
        {userPhotos}
        <StyledText style={styles.fallbackMemeSwipeInfo} variant="b2-m">
          Check your likes in ‘Schmoozed you ❤️’ to find a match you vibe with.
        </StyledText>
      </View>
      <Divider />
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
          <StyledText style={{ color: colors.primary.yaleBlue }} variant="b2-m">
            See who likes you
          </StyledText>
          <ArrowIcon color={colors.primary.yaleBlue} size={1} />
        </View>
      </View>
    </View>
  );
};*/

export default MatchesEmptyStates;
