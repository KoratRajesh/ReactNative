import { borderRadii, colors, dimensions } from '@foundation';

import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
    paddingBottom: dimensions[3],
    paddingHorizontal: dimensions[5],
    width: '100%',
  },
  headerButtons: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
  },
  headerIcon: {
    aspectRatio: 1 / 1,
    height: dimensions[4.5],
  },
  headerText: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  headingWrapper: {
    flex: 1,
    justifyContent: 'center',
  },
  iconContainer: {
    alignItems: 'center',
    aspectRatio: 1,
    backgroundColor: colors.background.white,
    borderColor: colors.divider.blueBorder,
    borderRadius: 16,
    borderWidth: 1,
    height: 32,
    justifyContent: 'center',
  },
  redDot: {
    backgroundColor: colors.semantics.cinnamonRed,
    borderRadius: borderRadii.full,
    height: '100%',
    width: '100%',
  },
  redDotWrap: {
    backgroundColor: colors.background.arcticBlue,
    borderRadius: borderRadii.full,
    height: dimensions[3],
    padding: 1.6,
    position: 'absolute',
    right: -3,
    top: -3,
    width: dimensions[3],
  },
  unreadDot: {
    backgroundColor: colors.red,
    borderRadius: 100,
    height: 5,
    width: 5,
  },
});

export default styles;
