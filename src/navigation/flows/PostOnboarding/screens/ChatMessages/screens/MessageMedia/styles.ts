import { StyleSheet } from 'react-native';
import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

import { convertBase100ToHex } from '@utils';

const button_bg = '#3939397A';

const styles = StyleSheet.create({
  actionButton: {
    alignItems: 'center',
    backgroundColor: button_bg,
    borderRadius: borderRadii.full,
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  actionLabel: {
    color: colors.common.white,
  },
  backBtn: {
    borderColor: colors.primary.yaleBlue,
    borderRadius: 30,
    borderWidth: 1.2,
    padding: 8,
  },
  captionWrapper: {
    alignItems: 'center',
    backgroundColor: colors.typography.vampireBlack + convertBase100ToHex(60),
    bottom: 0,
    padding: 20,
    paddingHorizontal: 16,
    position: 'absolute',
    width: '100%',
  },
  divider: {
    backgroundColor: colors.typography.onyx,
    height: 1.2,
    left: 20,
    position: 'absolute',
    right: 20,
    top: 10,
    zIndex: 1,
  },
  footerActionsWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[5],
    height: dimensions[24],
    justifyContent: 'flex-end',
    paddingRight: dimensions[5],
    paddingTop: dimensions[3],
  },
  footerView: {
    flexDirection: 'row',
    height: dimensions[18],
    justifyContent: 'center',
    paddingTop: dimensions[3],
  },
  headerWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    paddingBottom: 12,
    paddingHorizontal: 20,
  },
  image: {
    flex: 1,
    width: '100%',
  },
  mediaWrapper: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  nextBtn: {
    backgroundColor: colors.common.black,
    borderColor: colors.typography.onyx,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.normal,
    padding: dimensions[2],
    position: 'absolute',
    right: dimensions[5],
    top: dimensions[2.5],
  },
  prevBtn: {
    backgroundColor: colors.common.black,
    borderColor: colors.typography.onyx,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.normal,
    left: dimensions[5],
    padding: dimensions[2],
    position: 'absolute',
    top: dimensions[2.5],
    transform: [{ scaleX: -1 }],
  },
  videoControlWrapper: {
    alignItems: 'center',
    backgroundColor: colors.typography.vampireBlack + convertBase100ToHex(40),
    flexDirection: 'row',
    height: 80,
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    width: '100%',
  },
  wrapper: {
    backgroundColor: colors.typography.vampireBlack,
    flex: 1,
  },
});

export default styles;
