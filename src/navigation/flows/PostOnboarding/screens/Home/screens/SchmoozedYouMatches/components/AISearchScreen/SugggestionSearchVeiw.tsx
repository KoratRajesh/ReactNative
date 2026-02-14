import { StyledText } from '@components';
import { SearchWithBlueSparkle } from '@components/oasis/Icon/Search/SearchIcon';
import FastImage from '@d11/react-native-fast-image';
import { borderRadii, colors, dimensions } from '@foundation';
import {
  usePendingMatchSearchSuggestionsQuery,
  useUserDetailsQuery,
} from '@hooks';
import { Dimensions, Pressable, StyleSheet, View } from 'react-native';

const SuggestionSearchView = ({
  onSuggestionPress,
}: {
  onSuggestionPress: (term: string) => void;
}) => {
  const { data: userData } = useUserDetailsQuery();
  const { data: pendingMatchSearchSuggestions, isLoading } =
    usePendingMatchSearchSuggestionsQuery();
  if (isLoading) {
    return null;
  }
  const placeholders = pendingMatchSearchSuggestions?.searchSuggestions || [];
  return (
    <View style={styles.container}>
      <FastImage
        source={require('@images/schmoozed-you-matches-screen/suggestion-search-view-bg.webp')}
        style={styles.backgroundImage}
      />
      <View style={styles.contentWrapper}>
        <StyledText variant="h2">Hi, {userData?.firstName}</StyledText>
        <StyledText style={styles.subtitle} variant="b1-m">
          Vibe search & find your one
        </StyledText>
        {!!placeholders.length && (
          <View style={styles.placeholdersContainer}>
            {placeholders.map((placeholder, index) => (
              <Pressable
                key={index.toString() + placeholder}
                style={styles.placeholderItem}
                onPress={() => onSuggestionPress(placeholder)}
              >
                <SearchWithBlueSparkle
                  color={colors.primary.yaleBlue}
                  size={dimensions[4]}
                />
                <View style={styles.spacer} />
                <StyledText
                  numberOfLines={1}
                  style={styles.placeholderText}
                  variant="b1-m"
                >
                  {placeholder}
                </StyledText>
              </Pressable>
            ))}
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  backgroundImage: {
    height: 120,
    width: '100%',
  },
  container: {
    alignItems: 'center',
    gap: dimensions[3],
    justifyContent: 'center',
  },
  contentWrapper: {
    alignSelf: 'flex-start',
    gap: dimensions[4],
    marginLeft: dimensions[4],
  },
  placeholderItem: {
    alignItems: 'center',
    backgroundColor: colors.greenShades.gShadesGreen_10,
    borderRadius: borderRadii.md,
    flexDirection: 'row',
    maxWidth: Dimensions.get('window').width * 0.85,
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[1],
  },
  placeholderText: {
    color: colors.primary.yaleBlue,
    flexGrow: 0,
    flexShrink: 1,
  },
  placeholdersContainer: {
    alignItems: 'flex-start',
    gap: dimensions[4],
  },
  spacer: {
    width: dimensions[1],
  },
  subtitle: {
    color: colors.typography.onyx,
  },
});

export default SuggestionSearchView;
