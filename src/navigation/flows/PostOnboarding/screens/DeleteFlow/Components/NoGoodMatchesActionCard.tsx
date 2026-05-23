import { StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { colors, dimensions } from '@foundation';
import { Pressable, View } from 'react-native';
import { StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { memo } from 'react';

interface Props {
  onPressSearch: () => void;
  onPressMatchmaker: () => void;
}

const NoGoodMatchesActionCard = ({
  onPressSearch,
  onPressMatchmaker,
}: Props) => {
  return (
    <View style={styles.container}>
      <StyledText style={styles.label} variant="c1-m">
        HAVE YOU TRIED A QUICKER WAY?
      </StyledText>
      <View style={styles.row}>
        <Pressable style={styles.tile} onPress={onPressSearch}>
          <LinearGradient
            colors={['#FFFFFF', '#EDF6FF']}
            style={styles.gradient}
          />
          <FastImage
            resizeMode="contain"
            source={require('@images/common/ai-search-ill-2.webp')}
            style={styles.searchImage}
          />
          <StyledText style={styles.tileTitle} variant="h4">
            Search people
          </StyledText>
          <StyledText style={styles.tileSubtext} variant="b2">
            Vibe search & find your one
          </StyledText>
        </Pressable>
        <Pressable style={styles.tile} onPress={onPressMatchmaker}>
          <LinearGradient
            colors={['#FFFFFF', '#EDF6FF']}
            style={styles.gradient}
          />
          <FastImage
            source={require('@images/chat-screen/dating-coach.webp')}
            style={styles.coachImage}
          />
          <StyledText style={styles.tileTitle} variant="h4">
            Matchmaker
          </StyledText>
          <StyledText style={styles.tileSubtext} variant="b2">
            Talk to Riya and get curated matches
          </StyledText>
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  coachImage: { height: 52, width: 52 },
  container: {
    backgroundColor: colors.common.white,
    borderRadius: 20,
    gap: dimensions[4],
    marginTop: dimensions[3],
    padding: 16,
  },
  gradient: StyleSheet.absoluteFillObject,
  label: {
    color: colors.primary.blueShadesBlue_3,
    letterSpacing: 1.5,
    textAlign: 'center',
  },
  row: {
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'space-between',
  },
  searchImage: { height: 52, width: '100%' },
  tile: {
    alignItems: 'center',
    borderColor: colors.divider.dividerWhiteDiv,
    borderRadius: 20,
    borderWidth: 0.8,
    flex: 1,
    gap: 8,
    overflow: 'hidden',
    paddingHorizontal: 8,
    paddingVertical: 12,
  },
  tileSubtext: {
    color: colors.typography.onyx,
    textAlign: 'center',
  },
  tileTitle: {
    color: colors.primary.yaleBlue,
    textAlign: 'center',
  },
});

export default memo(NoGoodMatchesActionCard);
