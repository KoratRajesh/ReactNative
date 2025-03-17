import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  allInsiteTitle: { alignItems: 'center', flexDirection: 'row', gap: 8 },
  allInsiteWrap: { gap: 12 },
  cardsWrap: {
    gap: 24,
    justifyContent: 'center',
    paddingTop: dimensions[5],
    zIndex: 1,
  },
  headerInfoText: {
    color: colors.typography.tDisabled,
  },
  headerTitleText: {
    color: colors.common.white,
  },
  insideWrapper: {
    alignItems: 'center',
    gap: dimensions[3],
    paddingTop: dimensions[20],
  },
  shareButton: {
    alignSelf: 'center',
  },
  titleImage: {
    aspectRatio: 260 / 40,
    height: 40,
    marginBottom: dimensions[3],
  },
  wrapper: {
    flex: 1,
    padding: dimensions[5],
  },
});

export default styles;
