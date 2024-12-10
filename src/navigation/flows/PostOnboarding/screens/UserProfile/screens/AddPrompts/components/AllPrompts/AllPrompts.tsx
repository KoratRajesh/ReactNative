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
/*
import { StyledText } from '@components';
import { Animated, FlatList, TouchableOpacity, View } from 'react-native';
import styles from './styles';
import { useRef, useState } from 'react';
import PagerView from 'react-native-pager-view';
import { useFetchInitData } from '@hooks';

const AllPrompts = () => {
  const { data: prompts } = useFetchInitData({
    select: (data) => data.promptsWithCategories,
  });

  const [selectedTab, setSelectedTab] = useState(0);
  const pagerRef = useRef<PagerView>(null);
  const tabListRef = useRef<FlatList>(null);

  const tabs = [
    'Who I am',
    'Feeling nostalgic',
    "Let's get real",
    'Dating choices',
  ];
  const data = {
    0: [
      'Bio',
      'My bestie would describe me as',
      'My Instagram story is filled with',
      "Whenever I'm upset or angry, I",
      'My go-to midnight snack',
      'I can talk endlessly about',
      'No flex but my biggest flex is',
      'If I were a meme, I’d be',
      "I'm low-key really good at",
      "I'm delulu about",
      'A boomer trait I have',
      'If I had brain rot, it’d be from',
      "I'm up for murder if",
    ],
    1: [
      'Growing up, I wanted to be',
      'An old song that lives rent free in my mind',
      'The most ridiculous thing I believed as a kid',
      'The craziest thing I’ve done for fun',
      "The oldest video game I've ever played",
      'The lamest excuse I’ve used for being late',
      'A flop movie I secretly loved',
      'Dumbest thing I was punished in school for',
      'A historical moment I wish I was part of',
    ],
    2: [
      "If I wasn't in college, I would be",
      'Next on my bucket list',
      'The GOAT comedian is…',
      'Corporate world is scary, what if',
      'Born to ___ but forced to ___',
      "I'd be rich if I got paid for",
      'The dream destination I’m saving for',
      'Totally wasted my money buying',
      'Guess my job from this lame description',
      'A protest I would show up for',
    ],
    3: [
      'We would vibe if',
      "I'm a green flag because",
      'Red flags I watch out for',
      'A pickup line that kills the vibe',
      'The hottest trait you can have',
      'My biggest ick in a partner',
      'The aesthetics I’d prefer on our first date',
      'My toxic trait is',
    ],
  };

  const onTabPress = (index: number) => {
    setSelectedTab(index);
    pagerRef.current?.setPage(index);
    scrollToTab(index);
  };

  const onPageChange = (position: number) => {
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

  const renderList = (tabIndex: number) => (
    <Animated.FlatList
      ItemSeparatorComponent={() => <View style={styles.divider} />}
      data={data[tabIndex]}
      keyExtractor={(item, index) => `${item.title}-${index}`}
      showsVerticalScrollIndicator={false}
      renderItem={({ item }) => (
        <View style={styles.listItem}>
          <StyledText variant="b1-m">{item}</StyledText>
        </View>
      )}
    />
  );

  return (
    <View style={styles.wrapper}>
      <View style={styles.pagerView}>
        <View>
          <Animated.FlatList
            ref={tabListRef}
            horizontal
            contentContainerStyle={styles.pagerheader}
            data={tabs}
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
          {tabs.map((_, index) => (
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
*/
