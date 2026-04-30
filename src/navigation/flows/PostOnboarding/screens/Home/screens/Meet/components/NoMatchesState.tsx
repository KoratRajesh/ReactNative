import { BellIcon, StyledText, TickIcon } from '@components';
import { Dimensions, Pressable, StyleSheet, View } from 'react-native';
import { colors } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { memo } from 'react';

const SKELETON_ITEMS = ['sk-1', 'sk-2', 'sk-3'];
const MatchCardSkeleton = memo(() => (
  <View style={styles.matchCardSkeleton}>
    {SKELETON_ITEMS.map((item) => (
      <View key={item} style={styles.matchCardStyle} />
    ))}
  </View>
));

const NoMatchesState = ({
  onPressNotifyMe,
  isNotifyClicked,
}: {
  onPressNotifyMe: () => void;
  isNotifyClicked?: boolean;
}) => {
  return (
    <View style={styles.wrapper}>
      <StyledText style={styles.title}>
        Matches not available. They will be shown here once available.
      </StyledText>
      <Pressable
        disabled={isNotifyClicked}
        style={[
          styles.notifyMeButton,
          isNotifyClicked && styles.buttonDisabled,
        ]}
        onPress={onPressNotifyMe}
      >
        {isNotifyClicked ? (
          <TickIcon color={colors.typography.blueDisabled} />
        ) : (
          <BellIcon color={colors.background.tidalGreen} />
        )}
        <StyledText
          style={[
            styles.notifyText,
            isNotifyClicked ? styles.textDisabled : styles.textEnabled,
          ]}
        >
          {isNotifyClicked ? 'Will notify you' : 'Notify me'}
        </StyledText>
      </Pressable>
      <MatchCardSkeleton />
    </View>
  );
};

const styles = StyleSheet.create({
  buttonDisabled: {
    opacity: 0.6,
  },
  matchCardSkeleton: {
    flexDirection: 'row',
    gap: 10,
  },
  matchCardStyle: {
    aspectRatio: 3 / 4,
    backgroundColor: colors.common.white + convertBase100ToHex(10),
    borderRadius: 20,
    width: (Dimensions.get('window').width - 40 - 20) / 3,
  },
  notifyMeButton: {
    alignItems: 'center',
    backgroundColor: colors.common.white + convertBase100ToHex(10),
    borderRadius: 20,
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'center',
    padding: 12,
  },
  notifyText: {
    fontWeight: '500',
  },
  textDisabled: {
    color: colors.background.blueDisabled,
  },
  textEnabled: {
    color: colors.background.tidalGreen,
  },
  title: {
    color: colors.common.white,
    textAlign: 'center',
  },
  wrapper: {
    alignItems: 'center',
    flexDirection: 'column',
    flex: 1,
    gap: 20,
    paddingBottom: 20,
    paddingHorizontal: 20,
    paddingTop: 8,
  },
});

export default memo(NoMatchesState);
