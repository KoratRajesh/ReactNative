import { StyleSheet } from 'react-native';

import { convertBase100ToHex } from '@utils';

import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  gridSystem,
} from '@foundation';

const OUTER_CARD_PADDING = dimensions[2];

const styles = StyleSheet.create({
  gif: {
    aspectRatio: 1 / 1,
    width: '100%',
  },
  gifCover: { ...StyleSheet.absoluteFillObject },
  media: {
    aspectRatio: 1 / 1,
    borderColor: colors._newColors.common.white,
    borderRadius: borderRadii['xs'],
    borderWidth: borderWidths['thick'],
    overflow: 'hidden',
    width: dimensions[10],
  },
  mediaMessage: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
  },
  mediaMessageText: { color: colors._newColors.typography.onyx },
  mediaReplyIcon: {
    aspectRatio: 1 / 1,
    width: dimensions[3],
  },
  name: { color: colors._newColors.primary.yaleBlue },
  otherUserBubbleWrapper: {
    backgroundColor:
      colors._newColors.typography.vampireBlack + convertBase100ToHex(8),
  },
  selfBubbleWrapper: {
    backgroundColor: colors._newColors.monoVariants.chillGrey_2,
  },
  text: { color: colors._newColors.typography.onyx },
  textContentWrapper: {
    flex: 1,
    gap: dimensions[1.5],
    justifyContent: 'center',
  },
  wrapper: {
    borderRadius: 20 - OUTER_CARD_PADDING,
    flexDirection: 'row',
    gap: dimensions[1],
    minWidth: gridSystem.screenGrid.getWidthByColumns(3),
    padding: dimensions[2],
  },
});

export default styles;
