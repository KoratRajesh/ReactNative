import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bgImage: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: borderRadii.lg,
  },
  contentWrapper: {
    gap: dimensions[8],
  },
  infoText: { color: colors.typography.tDisabled, textAlign: 'center' },
  infoWrap: {
    alignItems: 'center',
    gap: dimensions[3],
    width: '100%',
  },
  mainWrapper: {
    height: '100%',
    width: '100%',
  },
  noPeopleIcon: {
    alignSelf: 'center',
    aspectRatio: 1.36,
    height: dimensions[22],
  },
  progressBar: {
    backgroundColor: colors.background.tidalGreen,
    height: '100%',
  },
  progressContainer: {
    backgroundColor: colors.common.transparent,
    height: dimensions[1.5],
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  title: { color: colors.typography.tDisabled },
  wrapper: {
    borderRadius: borderRadii.lg,
    flex: 1,
    justifyContent: 'center',
    overflow: 'hidden',
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
