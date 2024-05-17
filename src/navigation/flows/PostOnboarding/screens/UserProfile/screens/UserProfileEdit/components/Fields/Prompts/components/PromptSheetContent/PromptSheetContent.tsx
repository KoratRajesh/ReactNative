import { Pressable, View } from 'react-native';

import { ForwardIcon, OuterShadowView, Show, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { useFetchInitData, useUserDetailsQuery } from '@hooks';

import styles from './styles';
import type { Props } from './types';
import { FlatList } from 'react-native-gesture-handler';
import { useMemo } from 'react';

const PromptSheetContent = ({ initialValue, onSelect }: Props) => {
  const { data: prompts } = useFetchInitData({ select: (data) => data.prompt });
  const { data: userPrompts } = useUserDetailsQuery({
    select: (data) => data.bioPromptResponses,
  });
  const promptsList = useMemo(() => {
    const promptsMap = userPrompts?.map((prompt) => prompt.prompt) ?? [];
    return (
      prompts?.filter((prompt) => {
        if (prompt === initialValue) return true;
        return !promptsMap.includes(prompt);
      }) ?? []
    );
  }, [initialValue, prompts, userPrompts]);
  const renderItem = ({ item }) => {
    const selectPrompt = () => {
      if (onSelect) onSelect(item);
    };

    const tileStyle =
      item === initialValue
        ? { ...styles.tile, ...styles.selectedTile }
        : styles.tile;

    return (
      <Pressable onPress={selectPrompt}>
        <OuterShadowView
          boxStyle={tileStyle}
          shadowVariant="none"
          wrapperStyle={styles.tileWrapper}
        >
          <StyledText style={styles.tileText} variant="b1-m">
            {item}
          </StyledText>
          <ForwardIcon
            size={dimensions[4]}
            color={
              item === initialValue
                ? colors._newColors.greenShades.greenDull1
                : colors._newColors.primary.yaleBlue
            }
          />
        </OuterShadowView>
      </Pressable>
    );
  };

  return (
    <Show when={!!prompts}>
      <FlatList
        ListHeaderComponent={Header}
        ListHeaderComponentStyle={styles.headerWrapper}
        contentContainerStyle={styles.list}
        data={promptsList}
        initialNumToRender={prompts?.length}
        keyExtractor={(prompt) => prompt}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
      />
    </Show>
  );
};

const Header = () => {
  return (
    <View style={styles.header}>
      <StyledText style={styles.headerSubtitle} variant="h3">
        Select a prompt
      </StyledText>
    </View>
  );
};

export default PromptSheetContent;
