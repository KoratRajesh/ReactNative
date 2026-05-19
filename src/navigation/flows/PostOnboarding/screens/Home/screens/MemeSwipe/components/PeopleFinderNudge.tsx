import { StyledText } from '@components';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { colors, dimensions } from '@foundation';
import { memo, useEffect, useMemo, useState } from 'react';
import { BlurView } from 'expo-blur';
import { SearchWithBlueSparkle } from '@components/oasis/Icon/Search/SearchIcon';
import { LinearGradient } from 'expo-linear-gradient';
import {
  useFetchInitData,
  usePendingMatchSearchSuggestionsQuery,
} from '@hooks';

const PeopleFinderNudge = ({
  onPressSearch,
  onClose,
}: {
  onPressSearch: (query?: string) => void;
  onClose: () => void;
}) => {
  const { data: suggestionsData } = usePendingMatchSearchSuggestionsQuery();
  const suggestions = suggestionsData?.searchSuggestions || [
    'Career-focused and ambitious',
    'Loves Zindagi Na Milegi Dobara',
  ];

  const { data: config } = useFetchInitData();
  const placeholdersList = useMemo(
    () => config?.u1AiSearchPlaceholderSuggestions || [],
    [config?.u1AiSearchPlaceholderSuggestions]
  );
  const [placeholder, setPlaceholder] = useState('Short girl, content creator');

  useEffect(() => {
    if (placeholdersList.length > 0) {
      setPlaceholder(
        placeholdersList[Math.floor(Math.random() * placeholdersList.length)]
      );
    }
  }, [placeholdersList]);

  return (
    <View style={styles.wrapper}>
      <BlurView
        experimentalBlurMethod="dimezisBlurView"
        intensity={25}
        style={styles.bgWrap}
        tint="dark"
      />
      <Pressable style={styles.bgWrap} onPress={onClose} />
      <View style={styles.contentWrap}>
        <View style={styles.coachContainer}>
          <StyledText style={styles.title} variant="c1">
            PEOPLE FINDER
          </StyledText>
          <StyledText style={styles.subTitle} variant="b-ultra">
            {'Search the type of person you want to date'}
          </StyledText>
        </View>
        <ScrollView
          horizontal
          contentContainerStyle={styles.options}
          showsHorizontalScrollIndicator={false}
        >
          {suggestions.map((item, index) => (
            <Pressable
              key={index.toString() + item}
              style={styles.suggestionTile}
              onPress={() => onPressSearch(item)}
            >
              <SearchWithBlueSparkle
                color={colors.typography.blueDisabled_2}
                size={16}
                starColor={colors.typography.blueDisabled_2}
              />
              <StyledText style={styles.suggestionTileText} variant="b2">
                {item}
              </StyledText>
            </Pressable>
          ))}
        </ScrollView>
        <Pressable
          style={styles.searchBox}
          onPress={() => onPressSearch('search_box')}
        >
          <StyledText style={styles.searchBoxText} variant="b2">
            {placeholder}
          </StyledText>
          <View style={styles.searchIcon}>
            <LinearGradient
              colors={['#0E5E91', '#0D3B5C']}
              style={styles.bgGradient}
            />
            <SearchWithBlueSparkle
              color={colors.common.white}
              size={14}
              starColor={colors.common.white}
            />
          </View>
        </Pressable>
      </View>
    </View>
  );
};

export default memo(PeopleFinderNudge);

const styles = StyleSheet.create({
  bgGradient: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 20,
  },
  bgWrap: StyleSheet.absoluteFillObject,
  coachContainer: {
    gap: dimensions[5],
    paddingHorizontal: dimensions[5],
  },
  contentWrap: {
    backgroundColor: colors.background.arcticBlue,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    gap: dimensions[5],
    overflow: 'hidden',
    paddingBottom: 44,
    paddingTop: dimensions[6],
  },
  options: {
    gap: dimensions[2],
    paddingHorizontal: dimensions[5],
  },
  searchBox: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderColor: colors.typography.blueDisabled_2,
    borderRadius: 30,
    borderWidth: 0.8,
    flexDirection: 'row',
    height: 48,
    justifyContent: 'center',
    marginHorizontal: dimensions[5],
    paddingHorizontal: dimensions[3],
  },
  searchBoxText: { color: colors.typography.typoSecondary, flex: 1 },
  searchIcon: { borderRadius: 20, overflow: 'hidden', padding: 6 },
  subTitle: {
    color: colors.primary.blueShadesBlue_2,
    textAlign: 'center',
  },
  suggestionTile: {
    backgroundColor: colors.primary.blueShadesBlue_11,
    borderRadius: 20,
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[1],
  },
  suggestionTileText: { color: colors.typography.blueDisabled_2 },
  title: {
    color: colors.typography.onyx,
    letterSpacing: 2,
    textAlign: 'center',
  },
  wrapper: { flex: 1, justifyContent: 'flex-end' },
});
