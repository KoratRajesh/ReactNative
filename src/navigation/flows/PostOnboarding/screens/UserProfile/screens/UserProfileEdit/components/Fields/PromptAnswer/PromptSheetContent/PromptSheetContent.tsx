import { Pressable, View } from 'react-native';
import { BottomSheetFlatList } from '@gorhom/bottom-sheet';
import Constants from 'expo-constants';

import { ForwardIcon, OuterShadowView, StyledText } from '@components';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import type { Props } from './types';

const PROMPTS: string[] = Constants.expoConfig?.extra?.userPrompts;

const PromptSheetContent = ({ initialValue, onSelect }: Props) => {
  return (
    <BottomSheetFlatList
      ListHeaderComponent={Header}
      ListHeaderComponentStyle={styles.headerWrapper}
      contentContainerStyle={styles.list}
      data={PROMPTS}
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
                color={item === initialValue ? colors.fernGreen : colors.tfBlue}
                size={dimensions[4]}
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
