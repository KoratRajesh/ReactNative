import {
  BottomSheet,
  BottomSheetRef,
  CrossIcon,
  FaqIcon,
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
import { useRef, useState } from 'react';
import * as Haptics from 'expo-haptics';
import styles from './styles';
import { Props } from './types';
import { colors, dimensions } from '@foundation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import FastImage from 'react-native-fast-image';
import {
  EmptyPersonalityInsightsView,
  PIAccuracyFeedbackSheet,
  PiFiltersList,
  WhatIsItBottomSheet,
} from '../../components';
import { LinearGradient } from 'expo-linear-gradient';
import Toast from 'react-native-toast-message';
import { TabView } from 'react-native-tab-view';

const gradientHeaderBg = ['#050D17', '#061522', '#071A15'];
const PersonalityInsightsHome = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle: ViewStyle = { paddingTop: Math.max(top, dimensions[12]) };
  // const filterCategories: PiFilterCategory[] = Object.values(PiFilterCategory);
  const menuList = ['All', 'Not reviewed', 'Relatable', 'Added to profile'];
  const [tabIndex, setTabIndex] = useState(0);
  const tabListRef = useRef<FlatList>(null);
  const [showEmptyState, setShowEmptyState] = useState(false);
  const whatIsItSheetRef = useRef<BottomSheetRef>(null);
  const piAccuracyFeedbackSheetRef = useRef<BottomSheetRef>(null);

  const scrollToTab = (index: number) => {
    tabListRef.current?.scrollToIndex({
      index,
      animated: true,
      viewPosition: 0.5,
    });
  };

  const onTabPress = (index: number) => {
    if (tabIndex !== index) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setTabIndex(index);
      scrollToTab(index);
    }
  };

  const renderHeaderList = ({ item, index }) => (
    <TouchableOpacity
      key={index}
      style={[styles.chip, tabIndex === index && styles.selectedChip]}
      onPress={() => onTabPress(index)}
    >
      <StyledText
        style={[styles.chipText, tabIndex === index && styles.selectedChipText]}
        variant={tabIndex === index ? 'b2-m' : 'b2'}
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

  const onTapAddPi = () => {
    piAccuracyFeedbackSheetRef.current?.present();
  };

  const onSubmitFeedback = () => {
    piAccuracyFeedbackSheetRef.current?.dismiss();
    Toast.show({
      type: 'successToast',
      text1: `Feedback submitted! Thanks for helping us understand.`,
    });
  };

  const renderLazyPlaceholder = () => {
    return (
      <View style={{ paddingTop: 80 }}>
        <FastImage
          resizeMode="contain"
          source={require('@images/meme-personality-insights/insight_skelton.webp')}
          style={{ height: '100%', width: '100%' }}
        />
      </View>
    );
  };

  const onTabIndexChange = (index: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setTabIndex(index);
  };

  // const onPageChange = (position: number) => {
  //   if (selectedTab !== position) {
  //     Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  //     setSelectedTab(position);
  //     scrollToTab(position);
  //   }
  // };

  const renderScene = ({ route }) => {
    return (
      <PiFiltersList
        // showEmptyView
        tabTitle={route}
        onTapAddPi={onTapAddPi}
        onTapShareFeedback={onTapShareFeedback}
        onTapShareWithFriends={onTapShareWithFriends}
      />
    );
  };

  return (
    <ScreenFrame>
      <View style={styles.wrapper}>
        <FastImage
          source={require('@images/meme-personality-insights/pi_screen_bg.webp')}
          style={styles.bgImage}
        />
        <View style={styles.headerWrap}>
          <LinearGradient
            colors={gradientHeaderBg}
            end={{ x: 1, y: 0 }}
            locations={[0, 0.5, 1]}
            start={{ x: 0, y: 0 }}
            style={styles.gradientHeaderBg}
          />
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
        </View>
        <Show
          fallback={<EmptyPersonalityInsightsView />}
          when={!showEmptyState}
        >
          <TabView
            lazy
            swipeEnabled
            navigationState={{ index: tabIndex, routes: menuList }}
            renderLazyPlaceholder={renderLazyPlaceholder}
            renderScene={renderScene}
            renderTabBar={() => null}
            style={styles.pagerView}
            onIndexChange={onTabIndexChange}
          />
        </Show>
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
