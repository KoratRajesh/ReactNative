import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  buttonWrapper: {
    backgroundColor: colors.common.white,
    bottom: 0,
    gap: dimensions[3],
    left: 0,
    minHeight: dimensions[13],
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[4],
    position: 'absolute',
    right: 0,
  },
  infoWrap: {
    gap: dimensions[3],
  },
  locationIcon: { aspectRatio: 0.9, width: 240 },
  locationInfoWrapper: {
    alignItems: 'center',
    gap: dimensions[5],
  },
  subTitle: {
    color: colors.typography.typoSecondary,
    textAlign: 'center',
  },
  subTitleDefault: {
    color: colors.typography.onyx,
    textAlign: 'center',
  },
  title: {
    color: colors.typography.vampireBlack,
    textAlign: 'center',
  },
  wrapper: { flex: 1, justifyContent: 'center', paddingHorizontal: 20 },
});

export default styles;
