import { Pressable, View } from 'react-native';
import { BottomSheetFlatList } from '@gorhom/bottom-sheet';

import { ForwardIcon, OuterShadowView, StyledText } from '@components';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import type { Props } from './types';
import { useFetchInitData } from '@hooks';

const PromptSheetContent = ({ initialValue, onSelect }: Props) => {
  const { data: prompts } = useFetchInitData({ select: (data) => data.prompt });

  return (
    <BottomSheetFlatList
      ListHeaderComponent={Header}
      ListHeaderComponentStyle={styles.headerWrapper}
      contentContainerStyle={styles.list}
      data={prompts}
      keyExtractor={(prompt) => prompt}
      renderItem={({ item }) => {
        const selectPrompt = () => {
          onSelect(item);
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
      }}
    />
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
