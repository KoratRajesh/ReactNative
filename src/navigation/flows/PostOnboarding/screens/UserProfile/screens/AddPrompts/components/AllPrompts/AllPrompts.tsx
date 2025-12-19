import { StyledText } from '@components';
import { useFetchInitData, useUserDetailsQuery } from '@hooks';
import * as Haptics from 'expo-haptics';
import { useMemo, useRef, useState } from 'react';
import {
  Animated,
  FlatList,
  Pressable,
  TouchableOpacity,
  View,
} from 'react-native';
import { TabView } from 'react-native-tab-view';
import { AnswerFormProps } from '../../types';
import styles from './styles';

const AllPrompts = ({
  onSelectPrompt,
  theme = 'white',
  onSelectCategory,
}: AnswerFormProps) => {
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
  const tabListRef = useRef<FlatList>(null);
  const keysArray = Array.from(promptsMap.keys());

  const routes = useMemo(
    () =>
      keysArray.map((key, index) => ({
        key: `prompt-${index}`,
        title: key,
      })),
    [keysArray]
  );

  const onTabPress = (index: number) => {
    if (selectedTab !== index) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setSelectedTab(index);
      scrollToTab(index);
      onSelectCategory?.(keysArray[index]);
    }
  };

  const onPageChange = (position: number) => {
    if (selectedTab !== position) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setSelectedTab(position);
      scrollToTab(position);
      onSelectCategory?.(keysArray[position]);
    }
  };

  const scrollToTab = (index: number) => {
    tabListRef.current?.scrollToIndex({
      index,
      animated: true,
      viewPosition: 0.5,
    });
  };

  const onTapPrompt = (prompt: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onSelectPrompt && onSelectPrompt(prompt);
  };

  const renderHeaderList = ({ item, index }) => (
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
        {item}
      </StyledText>
    </TouchableOpacity>
  );

  const renderList = (tabIndex: number) => {
    const category = Array.from(promptsMap.keys())[tabIndex];
    const prompts = promptsMap.get(category) || [];
    return (
      <Animated.FlatList
        data={prompts}
        keyExtractor={(item) => `${item}`}
        renderItem={renderPromtList}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => (
          <View
            style={theme === 'white' ? styles.dividerWhite : styles.dividerBlue}
          />
        )}
      />
    );
  };

  const renderPromtList = ({ item }) => (
    <Pressable onPress={() => onTapPrompt(item)}>
      <View style={styles.listItem}>
        <StyledText variant="b1-m">{item}</StyledText>
      </View>
    </Pressable>
  );

  return (
    <View style={styles.wrapper}>
      <View style={styles.pagerView}>
        <View>
          <Animated.FlatList
            ref={tabListRef}
            horizontal
            contentContainerStyle={styles.pagerheader}
            data={keysArray}
            keyExtractor={(index) => `${index}`}
            renderItem={renderHeaderList}
            showsHorizontalScrollIndicator={false}
          />
        </View>
        <View style={styles.pagerView}>
          <TabView
            navigationState={{ index: selectedTab, routes }}
            renderTabBar={() => null}
            renderScene={({ route }) => {
              const tabIndex = routes.findIndex((r) => r.key === route.key);
              return <View style={styles.page}>{renderList(tabIndex)}</View>;
            }}
            onIndexChange={onPageChange}
          />
        </View>
      </View>
    </View>
  );
};

export default AllPrompts;
