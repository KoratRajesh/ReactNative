import { StyleSheet } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';

export const styles = StyleSheet.create({
  aiButtonGradient: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  aiButtonText: {
    color: colors.background.tidalGreen,
    letterSpacing: 1,
  },
  aiButtonWrapper: {
    alignItems: 'center',
    borderRadius: borderRadii.md,
    flexDirection: 'row',
    gap: 4,
    justifyContent: 'center',
    marginLeft: 1,
    marginRight: 1,
    marginTop: -45,
    overflow: 'hidden',
    paddingTop: 50,
    paddingVertical: dimensions[2],
    zIndex: 3,
  },
  bioTitle: {
    color: colors.primary.yaleBlue,
    marginLeft: dimensions[2],
  },
  bioTitleNoMargin: {
    color: colors.primary.yaleBlue,
  },
  bioWrapper: {
    gap: dimensions[2],
  },
  cardBackground1: {
    backgroundColor: colors.background.arcticBlue_1,
    borderColor: colors.background.arcticBlue,
    borderRadius: 16,
    borderWidth: 1,
    left: dimensions[4],
    position: 'absolute',
    right: dimensions[4],
    top: 12,
    transform: [{ rotate: '8deg' }],
    zIndex: 1,
  },
  cardBackground2: {
    backgroundColor: colors.background.arcticBlue_1,
    borderColor: colors.background.arcticBlue,
    borderRadius: 16,
    borderWidth: 1,
    left: dimensions[2],
    position: 'absolute',
    right: dimensions[2],
    top: 12,
    transform: [{ rotate: '4deg' }],
    zIndex: 1,
  },
  cardMain: {
    backgroundColor: colors.background.white,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: 16,
    borderStyle: 'dashed',
    borderWidth: 1.4,
    gap: dimensions[3],
    minHeight: 116,
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[4],
    width: '100%',
    zIndex: 5,
  },
  cardMainContent: {
    flexDirection: 'row',
  },
  container: {
    marginTop: dimensions[4],
    paddingTop: 12,
  },
  divider: {
    backgroundColor: colors.divider.dividerWhiteDiv,
    height: 1.2,
  },
  dot: {
    borderRadius: 2.21,
    width: 11.06,
  },
  dotsContainer: {
    alignItems: 'center',
    justifyContent: 'flex-start',
    marginRight: dimensions[3],
  },
  editActionWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'center',
  },
  editButtonWrapper: {
    gap: dimensions[2],
  },
  editText: {
    color: colors.primary.yaleBlue,
  },
  noBioHeader: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  noBioSubtitle: {
    color: colors.typography.tDisabled,
  },
  noBioWrapper: {
    gap: dimensions[2],
  },
  textContent: {
    flex: 1,
    flexGrow: 1,
  },
});
