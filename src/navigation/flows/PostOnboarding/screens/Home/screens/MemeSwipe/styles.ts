import { StyleSheet } from 'react-native';

import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  gridSystem,
} from '@foundation';
import { convertBase100ToHex } from '@utils';

const styles = StyleSheet.create({
  bar: {
    backgroundColor: colors.deepDarkBlue,
    borderRadius: borderRadii['xs'],
    borderWidth: borderWidths.zero,
    height: '100%',
    left: 0,
    position: 'absolute',
    top: 0,
    width: 0,
  },
  contentWrapper: {
    flex: 1,
    gap: dimensions[4.5],
  },
  deleteButton: {
    padding: dimensions[5],
  },
  emptyBar: {
    backgroundColor: colors.white,
    borderRadius: borderRadii.lg,
    borderWidth: borderWidths.zero,
    height: '100%',
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
    width: '100%',
  },
  headerIcon: {
    aspectRatio: 1 / 1,
    height: dimensions[4.5],
  },
  headerText: { flex: 1 },
  inviteHeader: {
    alignContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[4],
  },
  inviteProgressWrapper: {
    alignItems: 'flex-start',
    backgroundColor: colors.widgetColor,
    borderRadius: borderRadii['md'],
    flexDirection: 'column',
    gap: dimensions[2],
    minHeight: dimensions[17],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[3],
    shadowColor: colors.widgetShadowColor,
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 1,
    shadowRadius: 5,
  },
  logo: {
    aspectRatio: 172 / 48,
    width: dimensions[36],
  },

  memeReasonWrapper: {
    alignSelf: 'center',
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
    bottom: 16,
    left: 0,
    marginHorizontal: 10,
    padding: 16,
    position: 'absolute',
    right: 0,
  },

  progressWrapper: {
    borderRadius: borderRadii['xs'],
    flex: 1,
    height: dimensions[1.5],
    maxHeight: dimensions[1.5],
    overflow: 'hidden',
    position: 'relative',
  },

  reasons: {
    flexDirection: 'row',
    gap: dimensions[2],
    marginLeft: dimensions[4],
  },

  reasonsContainer: { gap: dimensions[5] },
  rejectedModalWrapper: {
    alignContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.black + convertBase100ToHex(40),
    flex: 1,
    justifyContent: 'center',
    padding: dimensions[5],
  },
  verificationRejectionImage: {
    alignSelf: 'center',
    aspectRatio: 1 / 1,
    borderRadius: borderRadii['full'],
  },
  wrapper: {
    flex: 1,
    gap: dimensions[5],
    paddingBottom: dimensions[5.5],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
});

export default styles;
