import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  allInsiteTitle: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  allInsiteWrap: { gap: dimensions[3] },
  cardsWrap: {
    gap: dimensions[6],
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
    paddingTop: dimensions[30],
  },
  shareButton: {
    alignSelf: 'center',
    position: 'absolute',
  },
  titleImage: {
    aspectRatio: 260 / 40,
    height: dimensions[10],
    marginBottom: dimensions[3],
  },
  wrapper: {
    flex: 1,
    padding: dimensions[5],
  },
});

export default styles;
