import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { borderRadii, colors, dimensions } from '@foundation';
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
import { useState, useEffect, useMemo } from 'react';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import styles from './styles';
import { View, FlatList, Image, Modal } from 'react-native';
import { convertBase100ToHex, getAge } from '@utils';
import { PurchasableGroupTypes } from '@types';
import { ShortcutPurchaseFailed, ShortcutPurchaseSuccess } from './components';
import { PaymentInvoiceModal } from '@navigation/flows/PostOnboarding/components';
import { useFetchInitData, usePaginatedShortcutMatchQuery } from '@hooks';
import { MatchProfile } from '@api/v3/matches/types';
// import { useNavigation } from '@react-navigation/native';
// import { ShortcutScreenNavigationProp } from './types';

const height = 20;
const gradientColors = [
  'rgba(0, 0, 0, 0.72)',
  'rgba(0, 0, 0, 0.6)',
  'rgba(0, 0, 0, 0.3)',
  'rgba(0, 0, 0, 0)',
  'rgba(0, 0, 0, 0)',
] as const;

const ShortcutScreen = () => {
  // const navigation = useNavigation<ShortcutScreenNavigationProp>();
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
  const onPressCheckOutNow = () => {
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
            variant={'h-bold'}
            style={{
              alignSelf: 'center',
              width: 220,
            }}
          >
            SHORTCUT
          </GradientText>
        </View>
        <StyledText style={styles.infoText} variant={'h2-r'}>
          Skip the meme swiping. Directly see profile suggestions
        </StyledText>
        <View style={{ alignItems: 'center', gap: 12 }}>
          <PrimaryButton
            borderWidth={0}
            isDisabled={showSwipeInfo}
            label="Get profiles now"
            size="md"
            onPress={onPressCheckOutNow}
          />
          <Animated.View style={animatedStyle}>
            <Show when={showSwipeInfo}>
              <StyledText
                style={{ color: colors.typography.onyx }}
                variant="b2-i"
              >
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
  const [isPaymentFailedVisible, setIsPaymentFailedVisible] = useState(false);

  // const [loading, setLoading] = useState(false);
  // const [hasMore, setHasMore] = useState(true);
  // const [page, setPage] = useState(1);
  // const paginatedData = fullStringList.slice(0, page * PAGE_SIZE);

  // const loadMore1 = useCallback(() => {
  //   if (page * PAGE_SIZE >= fullStringList.length) return;
  //   setPage((prev) => prev + 1);
  // }, [fullStringList.length, page, setPage]);

  // const onPressClose = () => {
  //   Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  //   onClose();
  // };

  const {
    // refetch: refetchProfiles,
    data: profilesList,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = usePaginatedShortcutMatchQuery({
    enabled: true,
  });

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
      <View
        style={{
          paddingVertical: 16,
          flexDirection: 'row',
          gap: 8,
          alignItems: 'center',
        }}
      >
        <FastImage
          source={require('@images/shortcut/shortcut-heading-icon.webp')}
          style={{ height: 20, aspectRatio: 1 }}
        />
        <StyledText variant="h4">Your shortcut profiles</StyledText>
      </View>
    );
  };

  const renderFooter = () => (
    <View
      style={{
        backgroundColor: colors.background.white,
        padding: 12,
        marginVertical: 16,
        borderRadius: 16,
        alignItems: 'center',
        gap: 12,
      }}
    >
      <View style={{ gap: 12, flexDirection: 'row', alignItems: 'center' }}>
        <FastImage
          resizeMode="contain"
          source={require('@images/shortcut/shortcut-tooltip-icon.webp')}
          style={{ height: 32, aspectRatio: 1 }}
        />
        <StyledText
          style={{ color: colors.typography.onyx, flex: 1 }}
          variant="b2-m"
        >
          Liking the Shortcut? Top up for more curated profiles.
        </StyledText>
      </View>
      <View>
        <StyledText
          style={{
            color: colors.primary.yaleBlue,
            paddingHorizontal: 12,
            paddingVertical: 8,
            backgroundColor: colors.primary.blueShadesBlue_11,
            borderRadius: borderRadii.full,
            borderWidth: 1.2,
            borderColor: colors.primary.yaleBlue,
          }}
        >
          See more profiles
        </StyledText>
      </View>
    </View>
  );
  // isFetchingNextPage ? (
  //   <ActivityIndicator style={{ margin: 16 }} />
  // ) : hasNextPage ? (
  //   //
  // ) : (
  //   <StyledText style={{ textAlign: 'center', margin: 16 }}>
  //     No more data
  //   </StyledText>
  // );

  const onPressGetShortcut = () => {};

  const loadMore = () => {
    console.log('======> load more', hasNextPage, isFetchingNextPage);
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  //TODO: remove
  useEffect(() => {
    // setLoading(false);
    // setHasMore(true);
    setIsPaymentFailedVisible(false);
    setInvoiceTitle('');
    setType('');
  }, []);

  // const renderedPronouns = pronouns?.map((item) => (
  //   <PronounChip key={item} pronoun={item} />
  // ));

  const renderItem = ({ item }: { item: MatchProfile }) => {
    const nameAge = `${item.otherUserProfile?.firstName ?? ''}, ${
      getAge(new Date(item.otherUserProfile?.dob)) ?? 0
    }`;
    return (
      <View
        style={{
          aspectRatio: 3 / 4,
          borderRadius: showBlurred ? 12 : 16,
          overflow: 'hidden',
        }}
      >
        <Show
          when={!showBlurred}
          fallback={
            <>
              <Image
                blurRadius={40}
                source={{
                  uri: item?.otherUserProfile?.userMedia[0]?.photoUrl ?? '',
                }}
                style={{
                  flex: 1,
                  width: '100%',
                  borderTopLeftRadius: dimensions[3],
                  borderTopRightRadius: dimensions[3],
                  overflow: 'hidden',
                  borderBottomLeftRadius: dimensions[3],
                  borderBottomRightRadius: dimensions[3],
                }}
              />
              <View
                style={{
                  position: 'absolute',
                  alignSelf: 'center',
                  top: '40%',
                  backgroundColor:
                    colors.common.black + convertBase100ToHex(35),
                  aspectRatio: 1,
                  padding: 8,
                  borderRadius: borderRadii.full,
                }}
              >
                <LockIcon size={20} />
              </View>
            </>
          }
        >
          <>
            <FastImage
              resizeMode="contain"
              style={styles.profileImage}
              source={{
                uri: item?.otherUserProfile?.userMedia[0]?.photoUrl ?? '',
              }}
            />
            <View
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: 0,
                bottom: 0,
              }}
            >
              <LinearGradient
                colors={gradientColors}
                locations={[0, 0.11, 0.21, 0.28, 1]}
                style={styles.gradient}
              />
              <View
                style={{
                  position: 'absolute',
                  bottom: 16,
                  left: 12,
                  right: 12,
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                }}
              >
                <StyledText style={{ color: colors.common.white }} variant="h3">
                  {nameAge}
                </StyledText>
                <StyledText
                  style={{ color: colors.background.tidalGreen }}
                  variant="h3"
                >
                  {`${item?.matchDetails?.humorMatchPercentage ?? 0}% match`}
                </StyledText>
              </View>
            </View>
            {/* <View style={styles.pronounWrapper}>
              {renderedPronouns}
              <Show when={distance ? distance <= 10 && distance >= 0 : false}>
                <PronounChip pronoun={`< ${distance} km away`} />
              </Show>
            </View> */}
          </>
        </Show>
      </View>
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
            <View
              style={{
                backgroundColor: colors.common.white,
                paddingVertical: 4,
                paddingHorizontal: 8,
                borderRadius: borderRadii.full,
                borderWidth: 1.2,
                borderColor: colors.divider.dividerBlueDiv,
              }}
            >
              <StyledText
                style={{ color: colors.typography.onyx }}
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
            <View style={{ alignItems: 'center', gap: 12 }}>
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
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={isPaymentFailedVisible}
      >
        <ShortcutPurchaseFailed
          onDismiss={() => setIsInvoiceModalVisible(false)}
        />
      </Modal>
    </ScreenFrame>
  );
};

export default ShortcutScreen;
