import { CrossIcon, ScreenFrame, StyledText } from '@components';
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
import PagerView from 'react-native-pager-view';
import { colors, dimensions } from '@foundation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import FastImage from 'react-native-fast-image';
import { PersonalityInsightsMainCard } from '../../components';

const PersonalityInsightsHome = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle: ViewStyle = { paddingTop: Math.max(top, dimensions[12]) };

  const menuList = ['All', 'Not reviewed', 'Relatable', 'Added to profile'];
  const [selectedTab, setSelectedTab] = useState(0);
  const pagerRef = useRef<PagerView>(null);
  const tabListRef = useRef<FlatList>(null);

  const cards = Array.from({ length: 10 }, (_, i) => `Card ${i + 1}`);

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

  // const onTapPrompt = (prompt: string) => {
  //   Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  //   console.log(prompt);
  // };

  const renderHeaderList = ({ item, index }) => (
    <TouchableOpacity
      key={index}
      style={[styles.chip, selectedTab === index && styles.selectedChip]}
      onPress={() => onTabPress(index)}
    >
      <StyledText
        variant={selectedTab ? 'b2' : 'b2-m'}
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

  const renderNestedPagerView = () => (
    <PagerView
      overdrag
      initialPage={0}
      orientation="vertical"
      style={{
        flex: 1,
        width: '100%',
        height: '100%',
        backgroundColor: colors.red,
      }}
    >
      {cards.map((card) => (
        <View key={card}>
          <PersonalityInsightsMainCard />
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
        <View style={styles.headerWrap}>
          <View style={[styles.menuWrapper, wrapperStyle]}>
            <Pressable style={styles.closeButton} onPress={closeButtonHandler}>
              <CrossIcon color={colors.background.white} size={dimensions[5]} />
            </Pressable>
            <Animated.FlatList
              ref={tabListRef}
              horizontal
              contentContainerStyle={styles.pagerheader}
              data={menuList}
              keyExtractor={(index) => `${index}`}
              renderItem={renderHeaderList}
              showsHorizontalScrollIndicator={false}
            />
          </View>
        </View>
        <PagerView
          ref={pagerRef}
          initialPage={0}
          style={styles.pagerView}
          onPageSelected={(e) => onPageChange(e.nativeEvent.position)}
        >
          {menuList.map((_, index) => (
            <View key={index} style={styles.page}>
              {renderNestedPagerView()}
            </View>
          ))}
        </PagerView>
      </View>
    </ScreenFrame>
  );
};

export default PersonalityInsightsHome;
