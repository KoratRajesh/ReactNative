import { StyledText } from '@components';
import {
  Animated,
  FlatList,
  Pressable,
  TouchableOpacity,
  View,
} from 'react-native';
import styles from './styles';
import { useMemo, useRef, useState } from 'react';
import PagerView from 'react-native-pager-view';
import { useFetchInitData, useUserDetailsQuery } from '@hooks';
import * as Haptics from 'expo-haptics';
import { AnswerFormProps } from '../../types';

const AllPrompts = ({ onSelectPrompt }: AnswerFormProps) => {
  const { data: allPrompts } = useFetchInitData({
    select: (data) => data.promptsWithCategories,
  });
  const { data: userPrompts } = useUserDetailsQuery({
    select: (data) => data.bioPromptResponses,
  });

  const promptsMap: Map<string, string[]> = useMemo(() => {
    const promptsMap = userPrompts?.map((prompt) => prompt.prompt) ?? [];
    return new Map(
      allPrompts?.map(({ category, prompts }) => [
        category,
        prompts.filter((prompt) => !promptsMap.includes(prompt)),
      ])
    );
  }, [allPrompts, userPrompts]);

  const [selectedTab, setSelectedTab] = useState(0);
  const pagerRef = useRef<PagerView>(null);
  const tabListRef = useRef<FlatList>(null);

  const onTabPress = (index: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setSelectedTab(index);
    pagerRef.current?.setPage(index);
    scrollToTab(index);
  };

  const onPageChange = (position: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setSelectedTab(position);
    scrollToTab(position);
  };

  const scrollToTab = (index: number) => {
    tabListRef.current?.scrollToIndex({
      index,
      animated: true,
      viewPosition: 0.5,
    });
  };

  const renderTab = (tab: string, index: number) => (
    <TouchableOpacity
      key={index}
      style={[styles.chip, selectedTab === index && styles.selectedChip]}
      onPress={() => onTabPress(index)}
    >
      <StyledText
        variant="b2-m"
        style={[
          styles.chipText,
          selectedTab === index && styles.selectedChipText,
        ]}
      >
        {tab}
      </StyledText>
    </TouchableOpacity>
  );

  const onTapPrompt = (prompt: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onSelectPrompt && onSelectPrompt(prompt);
  };

  const renderList = (tabIndex: number) => {
    const category = Array.from(promptsMap.keys())[tabIndex];
    const prompts = promptsMap.get(category) || [];
    return (
      <Animated.FlatList
        ItemSeparatorComponent={() => <View style={styles.divider} />}
        data={prompts}
        keyExtractor={(item, index) => `${item}-${index}`}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <Pressable onPress={() => onTapPrompt(item)}>
            <View style={styles.listItem}>
              <StyledText variant="b1-m">{item}</StyledText>
            </View>
          </Pressable>
        )}
      />
    );
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.pagerView}>
        <View>
          <Animated.FlatList
            ref={tabListRef}
            horizontal
            contentContainerStyle={styles.pagerheader}
            data={Array.from(promptsMap.keys())}
            keyExtractor={(index) => `${index}`}
            renderItem={({ item, index }) => renderTab(item, index)}
            showsHorizontalScrollIndicator={false}
          />
        </View>
        <PagerView
          ref={pagerRef}
          initialPage={0}
          style={styles.pagerView}
          onPageSelected={(e) => onPageChange(e.nativeEvent.position)}
        >
          {Array.from(promptsMap.keys()).map((_, index) => (
            <View key={index} style={styles.page}>
              {renderList(index)}
            </View>
          ))}
        </PagerView>
      </View>
    </View>
  );
};

export default AllPrompts;
