import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bgImage: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  cardWrapper: { marginHorizontal: 20 },
  closeButton: {
    alignItems: 'center',
    aspectRatio: 1,
    borderColor: colors.primary.yaleBlue,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.normal,
    justifyContent: 'center',
    width: dimensions[8],
  },
  contentWrapper: {
    alignItems: 'center',
    gap: dimensions[15],
    padding: dimensions[5],
  },
  divider: {
    backgroundColor: colors.divider.dividerBlueDiv + convertBase100ToHex(20),
    height: 1.2,
    width: '100%',
  },
  footer: {
    bottom: 0,
    left: 0,
    paddingHorizontal: dimensions[5],
    position: 'absolute',
    right: 0,
  },
  headerButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: dimensions[5],
  },
  headerWrap: {
    left: 0,
    position: 'absolute',
    right: 0,
  },
  shareButton: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1.5],
    justifyContent: 'center',
    paddingTop: 16,
  },
  shareButtonText: {
    color: colors.typography.tDisabled,
  },
  shareCardWrapper: {
    borderRadius: borderRadii.lg,
    left: -9999,
    marginHorizontal: dimensions[5],
    opacity: 1,
    overflow: 'hidden',
    position: 'absolute',
    top: -9999,
  },
  tipWrapper: {
    bottom: dimensions[8.5],
    position: 'absolute',
    right: dimensions[3],
  },
  toolTipTextWrapper: {
    backgroundColor: colors.common.white + convertBase100ToHex(14),
    borderRadius: borderRadii.sm,
    padding: dimensions[2],
  },
  tooltipText: { color: colors.common.white },
  tooltipWrapper: {
    position: 'absolute',
    right: dimensions[4],
    top: dimensions[13],
  },
  wrapper: {
    alignItems: 'center',
    borderRadius: 20,
    flex: 1,
    justifyContent: 'center',
    overflow: 'hidden',
  },
});

export default styles;
