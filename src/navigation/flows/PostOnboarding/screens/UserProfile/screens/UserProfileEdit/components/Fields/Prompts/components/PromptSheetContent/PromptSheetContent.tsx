import { Pressable, View } from 'react-native';

import { ForwardIcon, OuterShadowView, Show, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { useFetchInitData } from '@hooks';

import styles from './styles';
import type { Props } from './types';
import { FlatList } from 'react-native-gesture-handler';

const PromptSheetContent = ({ initialValue, onSelect }: Props) => {
  const { data: prompts } = useFetchInitData({ select: (data) => data.prompt });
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
            color={item === initialValue ? colors.fernGreen : colors.tfBlue}
            size={dimensions[4]}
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
        data={prompts}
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
