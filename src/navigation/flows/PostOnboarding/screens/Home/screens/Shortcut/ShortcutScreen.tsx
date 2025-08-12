import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, dimensions } from '@foundation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  GradientText,
  PrimaryButton,
  ScreenFrame,
  Show,
  StyledText,
  LockIcon,
  OutlinedText,
} from '@components';
import Svg, { Path } from 'react-native-svg';
import FastImage from '@d11/react-native-fast-image';
import { useState, useMemo } from 'react';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import styles from './styles';
import { View, FlatList, Image, Modal, Pressable } from 'react-native';
import { getAge } from '@utils';
import { PurchasableGroupTypes } from '@types';
import { ShortcutPurchaseSuccess } from './components';
import { PaymentInvoiceModal } from '@navigation/flows/PostOnboarding/components';
import { useFetchInitData, usePaginatedShortcutMatchQuery } from '@hooks';
import { MatchProfile } from '@api/v3/matches/types';
import { useNavigation } from '@react-navigation/native';
import { ShortcutScreenNavigationProp } from './types';
import AnimatedLottieView from 'lottie-react-native';

const height = 20;
const gradientColors = [
  'rgba(0, 0, 0, 0.72)',
  'rgba(0, 0, 0, 0.6)',
  'rgba(0, 0, 0, 0.3)',
  'rgba(0, 0, 0, 0)',
  'rgba(0, 0, 0, 0)',
] as const;

const ShortcutScreen = () => {
  const { data: configData } = useFetchInitData({});

  const isEligibleForShortcut: boolean = useMemo(() => {
    return configData?.isEligibleForShortcut ?? false;
  }, [configData?.isEligibleForShortcut]);

  return (
    <ScreenFrame>
      <Show fallback={<ShortcutIntroView />} when={isEligibleForShortcut}>
        <ShortcutProfilesScreen />
      </Show>
    </ScreenFrame>
  );
};

const ShortcutIntroView = () => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]) };
  const translateY = useSharedValue(-height);

  const [showSwipeInfo, setShowSwipeInfo] = useState(false);
  const onPressSeeProfiles = () => {
    setShowSwipeInfo(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    translateY.value = withTiming(showSwipeInfo ? -height : 0, {
      duration: 300,
    });
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <View style={[styles.wrapper, wrapperStyle]}>
      <View style={styles.cardTopWrap}>
        <LinearGradient
          colors={['#EDF6FF', '#B5DDF7']}
          style={styles.topGradientBg}
        />
        <FastImage
          resizeMode="contain"
          source={require('@images/shortcut/shortcut-intro-card-top.webp')}
          style={styles.headerEmptyImage}
        />
        <View style={styles.arcWrap}>
          <Svg
            height="100%"
            preserveAspectRatio="none"
            viewBox="0 0 1 1"
            width="100%"
          >
            <Path
              d="M 0,1 Q 0.5,0 1,1"
              fill={colors.background.arcticBlue}
              strokeWidth={0.01}
            />
          </Svg>
        </View>
        <FastImage
          resizeMode="contain"
          source={require('@images/shortcut/shortcut-with-bg.webp')}
          style={styles.shortcutCenterLogo}
        />
      </View>
      <View style={styles.infoWrap}>
        <View style={styles.titleInfo}>
          <StyledText style={styles.introducing} variant={'b1'}>
            Introducing
          </StyledText>
          <GradientText
            gradientColors={['#0E5E91', '#0D3B5C']}
            style={styles.gradientText}
            variant={'h-bold'}
          >
            SHORTCUT
          </GradientText>
        </View>
        <StyledText style={styles.infoText} variant={'h2-r'}>
          You’ve unlocked 10 profiles, go check them out!
        </StyledText>
        <View style={styles.getProfilesWrap}>
          <PrimaryButton
            borderWidth={0}
            isDisabled={showSwipeInfo}
            label="See 10 profiles"
            size="md"
            onPress={onPressSeeProfiles}
          />
          <Animated.View style={animatedStyle}>
            <Show when={showSwipeInfo}>
              <StyledText style={styles.swipeMore} variant="b2-i">
                Swipe some more memes to unlock this feature!
              </StyledText>
            </Show>
          </Animated.View>
        </View>
      </View>
    </View>
  );
};

const ShortcutProfilesScreen = () => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]) };
  const [type, setType] = useState<PurchasableGroupTypes | ''>('');
  const [invoiceTitle, setInvoiceTitle] = useState('');
  const [isInvoiceModalVisible, setIsInvoiceModalVisible] = useState(false);
  // const [isPaymentFailedVisible, setIsPaymentFailedVisible] = useState(false);

  const navigation = useNavigation<ShortcutScreenNavigationProp>();

  const {
    // refetch: refetchProfiles,
    data: profilesList,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = usePaginatedShortcutMatchQuery();

  // const showBlurred: boolean = useMemo(() => {
  //   const data = profilesList?.pages;
  //   if (!data) return false;
  //   return data[data.length - 1].showBlurred;
  // }, [profilesList]);
  const showBlurred: boolean = useMemo(() => {
    const data = profilesList?.pages;
    if (!data) return false;
    return data[data.length - 1].showBlurred;
  }, [profilesList]);

  const filteredData: MatchProfile[] = useMemo(() => {
    if (!profilesList?.pages?.length) return [];
    return profilesList.pages.flatMap((page) => page.pendingMatchList ?? []);
  }, [profilesList]);

  const totalProfiles: number = useMemo(() => {
    const data = profilesList?.pages;
    if (!data) return 0;
    return data[data.length - 1].pendingMatchesTotalCount;
  }, [profilesList]);

  const renderHeader = () => {
    if (showBlurred) return null;
    return (
      <View style={styles.listHeader}>
        <FastImage
          source={require('@images/shortcut/shortcut-heading-icon.webp')}
          style={styles.listHeaderIcon}
        />
        <StyledText variant="h4">Your shortcut profiles</StyledText>
      </View>
    );
  };

  const renderFooter = () =>
    totalProfiles === filteredData.length ? (
      <View style={styles.listFooter}>
        <View style={styles.listFooterInside}>
          <FastImage
            resizeMode="contain"
            source={require('@images/shortcut/shortcut-tooltip-icon.webp')}
            style={styles.tooltipIcon}
          />
          <StyledText style={styles.footerInfo} variant="b2-m">
            Liking the Shortcut? Top up for more curated profiles.
          </StyledText>
        </View>
        <Pressable onPress={onPressGetShortcut}>
          <StyledText style={styles.seeMoreProfiles}>
            See more profiles
          </StyledText>
        </Pressable>
      </View>
    ) : null;

  const onPressGetShortcut = () => {
    navigation.navigate('Monetization', {
      screen: 'Pricing',
      params: {
        groupType: 'SHORTCUT_PROFILE',
        isSwipeable: false,
        onSuccess: onPaymentSuccess,
        source: 'Shortcut screen',
      },
    });
  };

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

  const onPressProfile = (item: MatchProfile) => {
    //TODO: check condition
    navigation.navigate('MatchSuggestion', {
      type: 'pending',
      parent: 'meme-swipe',
      item: item,
    });
    // navigation.navigate('ReactToMatch', {
    //   from: 'shortcut',
    //   item: item,
    //   indexOfMatch: 0,
    // });
  };

  const loadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  const renderItem = ({ item }: { item: MatchProfile }) => {
    const distance = item.matchDetails?.distance;
    const pronouns = item.otherUserProfile?.pronouns;
    const nameAge = `${item.otherUserProfile?.firstName ?? ''}, ${
      getAge(new Date(item.otherUserProfile?.dob)) ?? 0
    }`;
    const renderedPronouns = pronouns?.map((item) => (
      <PronounChip key={item} pronoun={item} />
    ));
    const photoUrl = item?.otherUserProfile?.userMedia[0]?.photoUrl ?? '';
    const showTag = true;
    const isSuperLiked = true;
    const isCompliment = false;
    const tagTitle = 'Complimented you!'; //Supervibed you! //Schmoozed you!

    return (
      <Pressable
        style={styles.cardWrapper}
        onPress={() => onPressProfile(item)}
      >
        <Show
          when={!showBlurred}
          fallback={
            <>
              <Image
                blurRadius={40}
                style={styles.blurredImage}
                source={{
                  uri: photoUrl,
                }}
              />
              <View style={styles.lockIconWrap}>
                <LockIcon size={20} />
              </View>
            </>
          }
        >
          <View>
            <FastImage
              resizeMode="contain"
              style={styles.profileImage}
              source={{
                uri: photoUrl,
              }}
            />
            <View style={styles.imageOverlay}>
              <LinearGradient
                colors={gradientColors}
                locations={[0, 0.11, 0.21, 0.28, 1]}
                style={styles.gradient}
              />
              <View style={styles.profileInfoWrap}>
                <View style={styles.nameMatchInfo}>
                  <StyledText style={styles.nameText} variant="h3">
                    {nameAge}
                  </StyledText>
                  <StyledText style={styles.matchText}>
                    {`${item?.matchDetails?.humorMatchPercentage ?? 0}% match`}
                  </StyledText>
                </View>
                <View style={styles.pronounWrapper}>
                  {renderedPronouns}
                  <Show
                    when={distance ? distance <= 10 && distance >= 0 : false}
                  >
                    <PronounChip pronoun={`< ${distance} km away`} />
                  </Show>
                </View>
              </View>
              <Show when={showTag}>
                <View style={styles.schmoozedYouTag}>
                  <LinearGradient
                    style={styles.gradientBg}
                    colors={
                      isCompliment || isSuperLiked
                        ? ['#0C6267', '#05252C']
                        : ['#5FD8A0', '#5FD8A0']
                    }
                  />
                  <Show
                    when={isSuperLiked}
                    fallback={
                      <Show
                        when={isCompliment}
                        fallback={
                          <AnimatedLottieView
                            autoPlay
                            loop
                            source={require('@assets/lottie/match-recommendation/sy-nudge.json')}
                            speed={0.65}
                            style={styles.matchRecToolTip}
                          />
                        }
                      >
                        <FastImage
                          resizeMode="contain"
                          source={require('@images/common/Thunder3D.webp')}
                          style={{ height: 16, aspectRatio: 1 }}
                        />
                      </Show>
                    }
                  >
                    <FastImage
                      resizeMode="contain"
                      source={require('@images/common/YellowStar.webp')}
                      style={{ height: 16, aspectRatio: 1 }}
                    />
                  </Show>
                  <StyledText
                    variant="b2-b"
                    style={{
                      color:
                        isCompliment || isSuperLiked
                          ? colors.background.tidalGreen
                          : colors.typography.vampireBlack,
                    }}
                  >
                    {tagTitle}
                  </StyledText>
                </View>
              </Show>
            </View>
          </View>
        </Show>
      </Pressable>
    );
  };
  return (
    <ScreenFrame>
      <View style={styles.wrapper}>
        <View style={[styles.header, wrapperStyle]}>
          <View
            style={[
              styles.headingWrapper,
              { alignItems: totalProfiles > 0 ? 'flex-start' : 'center' },
            ]}
          >
            <OutlinedText variant="h2-pro">Shortcut</OutlinedText>
          </View>
          <Show when={totalProfiles > 0}>
            <View style={styles.profileLeftChip}>
              <StyledText
                style={styles.profileLeftText}
              >{`${totalProfiles} profiles left`}</StyledText>
            </View>
          </Show>
        </View>
        <Show when={showBlurred}>
          <View style={styles.infoHeader}>
            <FastImage
              resizeMode="contain"
              source={require('@images/shortcut/purchase-shortcut.webp')}
              style={styles.headerImage}
            />
            <StyledText style={styles.infoHeaderText}>
              Your Shortcut is ready, don’t miss this chance to see all profiles
            </StyledText>
            <View style={styles.getShortcut}>
              <PrimaryButton
                borderWidth={0}
                label="Get Shortcut"
                size="md"
                onPress={onPressGetShortcut}
              />
            </View>
          </View>
        </Show>
        <FlatList
          ItemSeparatorComponent={() => <View style={styles.listSeparator} />}
          ListFooterComponent={renderFooter}
          ListHeaderComponent={renderHeader}
          contentContainerStyle={styles.listWrap}
          data={filteredData}
          keyExtractor={(item, index) => `${item}-${index}`}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
          onEndReached={loadMore}
          onEndReachedThreshold={0.8}
        />
      </View>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={isInvoiceModalVisible}
      >
        {type === 'TWO_X_MEMES' ? (
          <ShortcutPurchaseSuccess
            onDismiss={() => setIsInvoiceModalVisible(false)}
          />
        ) : (
          <PaymentInvoiceModal
            title={invoiceTitle}
            type={type}
            onClose={() => setIsInvoiceModalVisible(false)}
          />
        )}
      </Modal>
      {/* <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={isPaymentFailedVisible}
      >
        <ShortcutPurchaseFailed
          onDismiss={() => setIsInvoiceModalVisible(false)}
        />
      </Modal> */}
    </ScreenFrame>
  );
};

const PronounChip = ({ pronoun }: { pronoun: string }) => {
  return (
    <View style={styles.buttonWrapper}>
      <StyledText style={styles.chipText} variant="b2-m">
        {pronoun}
      </StyledText>
    </View>
  );
};

export default ShortcutScreen;
