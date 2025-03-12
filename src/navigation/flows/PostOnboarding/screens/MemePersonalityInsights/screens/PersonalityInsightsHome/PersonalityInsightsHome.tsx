import {
  BottomSheet,
  BottomSheetRef,
  CrossIcon,
  EditIcon,
  FaqIcon,
  QuestionIcon,
  ScreenFrame,
  Show,
  StyledText,
} from '@components';
import {
  Animated,
  FlatList,
  Pressable,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import AnimatedLottieView from 'lottie-react-native';
import { useEffect, useRef, useState } from 'react';
import * as Haptics from 'expo-haptics';
import styles from './styles';
import { Props } from './types';
import PagerView from 'react-native-pager-view';
import { colors, dimensions } from '@foundation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import FastImage from 'react-native-fast-image';
import {
  EmptyPersonalityInsightsView,
  PersonalityInsightsMainCard,
  PIAccuracyFeedbackSheet,
  ShareWithFriendsButton,
  UserPhotoNAppLogoRow,
  WhatIsItBottomSheet,
} from '../../components';
import { LinearGradient } from 'expo-linear-gradient';
import Toast from 'react-native-toast-message';

const PersonalityInsightsHome = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle: ViewStyle = { paddingTop: Math.max(top, dimensions[12]) };

  const menuList = ['All', 'Not reviewed', 'Relatable', 'Added to profile'];
  const [selectedTab, setSelectedTab] = useState(0);
  const pagerRef = useRef<PagerView>(null);
  const tabListRef = useRef<FlatList>(null);
  const [showFirstCardInfo, setShowFirstCardInfo] = useState(true);
  const [showEmptyState, setShowEmptyState] = useState(true);
  const lottieRef = useRef<AnimatedLottieView>(null);
  const whatIsItSheetRef = useRef<BottomSheetRef>(null);
  const piAccuracyFeedbackSheetRef = useRef<BottomSheetRef>(null);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setShowFirstCardInfo(false);
    }, 5000);
    return () => {
      clearTimeout(timeout);
    };
  }, []);

  const cards = Array.from({ length: 3 }, (_, i) => `Card ${i + 1}`);

  const scrollToTab = (index: number) => {
    tabListRef.current?.scrollToIndex({
      index,
      animated: true,
      viewPosition: 0.5,
    });
  };

  const onTabPress = (index: number) => {
    if (selectedTab !== index) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setSelectedTab(index);
      pagerRef.current?.setPage(index);
      scrollToTab(index);
    }
  };

  const onPageChange = (position: number) => {
    if (selectedTab !== position) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setSelectedTab(position);
      scrollToTab(position);
    }
  };

  const renderHeaderList = ({ item, index }) => (
    <TouchableOpacity
      key={index}
      style={[styles.chip, selectedTab === index && styles.selectedChip]}
      onPress={() => onTabPress(index)}
    >
      <StyledText
        variant={selectedTab ? 'b2-m' : 'b2'}
        style={[
          styles.chipText,
          selectedTab === index && styles.selectedChipText,
        ]}
      >
        {item}
      </StyledText>
    </TouchableOpacity>
  );

  const closeButtonHandler = () => {
    navigation.goBack();
  };

  const onTapShareWithFriends = () => {
    // navigation.goBack();
    setShowEmptyState(true);
  };

  const quesionButtonHandler = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    whatIsItSheetRef.current?.present();
  };

  const onTapShareFeedback = () => {
    piAccuracyFeedbackSheetRef.current?.present();
  };

  const onSubmitFeedback = () => {
    piAccuracyFeedbackSheetRef.current?.dismiss();
    Toast.show({
      type: 'successToast',
      text1: `Feedback submitted! Thanks for helping us understand.`,
    });
  };

  const renderNestedPagerView = () => (
    <PagerView
      overdrag
      initialPage={0}
      orientation="vertical"
      style={styles.pagerWrap}
    >
      {cards.map((card, index) => (
        <View key={card} style={styles.cardsWrap}>
          <Show when={index === 0 && showFirstCardInfo}>
            <>
              <View style={styles.insideWrapper}>
                <FastImage
                  resizeMode="contain"
                  source={require('@images/meme-personality-insights/pi_title.webp')}
                  style={styles.titleImage}
                />
                <UserPhotoNAppLogoRow size={32} />
              </View>
              <View style={styles.allInsiteWrap}>
                <View style={styles.allInsiteTitle}>
                  <StyledText style={styles.headerTitleText} variant="h4">
                    All insights
                  </StyledText>
                  <QuestionIcon size={dimensions[4]} />
                </View>
                <StyledText style={styles.headerInfoText} variant="b2">
                  Here’s what Schmooze learned about you from your meme swipes
                  ✨
                </StyledText>
              </View>
            </>
          </Show>
          <Show fallback={<PersonalityInsightsMainCard />} when={index === 100}>
            <EmptyPersonalityInsightsView />
          </Show>
          <View style={styles.shareButton}>
            <ShareWithFriendsButton onTapShare={onTapShareWithFriends} />
          </View>
        </View>
      ))}
    </PagerView>
  );

  return (
    <ScreenFrame>
      <View style={styles.wrapper}>
        {/* Background Image */}
        <FastImage
          source={require('@images/meme-personality-insights/pi_screen_bg.webp')}
          style={styles.bgImage}
        />
        <Show
          when={!showEmptyState}
          fallback={
            <>
              <View style={styles.emptyDataWrapper}>
                <FastImage
                  resizeMode="contain"
                  source={require('@images/meme-personality-insights/pi_title.webp')}
                  style={styles.titleImage}
                />
                <View style={styles.piLottieWrap}>
                  <AnimatedLottieView
                    ref={lottieRef}
                    autoPlay
                    cacheComposition={false}
                    loop={false}
                    source={require('@assets/lottie/personality-insights/pi_with_bg.json')}
                    speed={1.5}
                    style={styles.piLottie}
                  />
                </View>
                <StyledText style={styles.title} variant="b1">
                  To get better personality insights, swipe memes consciously
                </StyledText>
              </View>
              <View style={styles.shareFeedbackWrap}>
                <StyledText style={styles.yourThoughtText} variant="h4">
                  Your thoughts matter
                </StyledText>
                <StyledText style={styles.yourThoughtSubtitleText} variant="b2">
                  Are the insights relatable? Let us know what you think
                </StyledText>
                <Pressable
                  style={styles.insideShareFeedback}
                  onPress={onTapShareFeedback}
                >
                  <EditIcon color={colors.background.tidalGreen} size={12} />
                  <StyledText
                    style={styles.shareYourFeedbackText}
                    variant="b2-m"
                  >
                    Share your feedback
                  </StyledText>
                </Pressable>
              </View>
            </>
          }
        >
          <PagerView
            ref={pagerRef}
            initialPage={0}
            style={styles.pagerView}
            onPageSelected={(e) => onPageChange(e.nativeEvent.position)}
          >
            {menuList.map((item) => (
              <View key={`${item}`} style={styles.page}>
                {renderNestedPagerView()}
              </View>
            ))}
          </PagerView>
        </Show>
        <LinearGradient
          colors={['#050D17', '#061522', '#071A15']}
          style={styles.headerWrap}
        >
          <View
            style={[
              showEmptyState ? styles.emptyHeaderButtons : {},
              styles.menuWrapper,
              wrapperStyle,
            ]}
          >
            <Pressable style={styles.closeButton} onPress={closeButtonHandler}>
              <CrossIcon color={colors.background.white} size={dimensions[5]} />
            </Pressable>
            <Show
              when={!showEmptyState}
              fallback={
                <Pressable
                  style={styles.closeButton}
                  onPress={quesionButtonHandler}
                >
                  <FaqIcon size={dimensions[4]} />
                </Pressable>
              }
            >
              <Animated.FlatList
                ref={tabListRef}
                horizontal
                contentContainerStyle={styles.pagerheader}
                data={menuList}
                keyExtractor={(index) => `${index}`}
                renderItem={renderHeaderList}
                showsHorizontalScrollIndicator={false}
              />
            </Show>
          </View>
        </LinearGradient>
      </View>
      <BottomSheet ref={whatIsItSheetRef}>
        <WhatIsItBottomSheet />
      </BottomSheet>
      <BottomSheet ref={piAccuracyFeedbackSheetRef}>
        <PIAccuracyFeedbackSheet
          isLoading={false}
          onSubmit={onSubmitFeedback}
        />
      </BottomSheet>
    </ScreenFrame>
  );
};

export default PersonalityInsightsHome;
