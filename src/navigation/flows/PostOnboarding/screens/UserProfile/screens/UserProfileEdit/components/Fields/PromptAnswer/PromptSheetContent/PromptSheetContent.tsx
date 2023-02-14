import { Pressable, View } from 'react-native';
import { BottomSheetFlatList } from '@gorhom/bottom-sheet';
import Constants from 'expo-constants';
import {
  ForwardIcon,
  OuterShadowView,
  OutlinedText,
  StyledText,
} from '@schmoozedating/oasis';
import { colors, dimensions } from '@schmoozedating/oasis/foundation';

import styles from './styles';

import { Props } from './types';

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
              shadowVariant="lg"
              wrapperStyle={styles.tileWrapper}
            >
              <StyledText style={styles.tileText} variant="b1-m">
                {item}
              </StyledText>
              <ForwardIcon color={colors.black} size={dimensions[4]} />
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
      <OutlinedText shadowVariant="sm" variant="h2-pro">
        Add Prompt
      </OutlinedText>
      <StyledText style={styles.headerSubtitle} variant="b2-m">
        Select a prompt
      </StyledText>
    </View>
  );
};

export default PromptSheetContent;
