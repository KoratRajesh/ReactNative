import { StyleSheet } from 'react-native';

import { convertBase100ToHex } from '@utils';

import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  gridSystem,
} from '@foundation';

const OUTER_CARD_RADIUS = borderRadii['md'];
const OUTER_CARD_PADDING = dimensions[2];

const styles = StyleSheet.create({
  gif: {
    aspectRatio: 1 / 1,
    width: '100%',
  },
  gifCover: { ...StyleSheet.absoluteFillObject },
  media: {
    aspectRatio: 1 / 1,
    borderColor: colors.white,
    borderRadius: borderRadii['2xs'],
    borderWidth: borderWidths['thick'],
    overflow: 'hidden',
    width: dimensions[10],
  },
  mediaMessage: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
  },
  mediaMessageText: { color: colors.onyx },
  mediaReplyIcon: {
    aspectRatio: 1 / 1,
    width: dimensions[2.5],
  },
  name: { color: colors.trexPurple },
  otherUserBubbleWrapper: {
    backgroundColor: colors.vampireBlack + convertBase100ToHex(8),
  },
  selfBubbleWrapper: { backgroundColor: colors.chillGrey2 },
  text: { color: colors.onyx },
  textContentWrapper: {
    flex: 1,
    gap: dimensions[1],
    justifyContent: 'center',
  },
  wrapper: {
    borderRadius: OUTER_CARD_RADIUS - OUTER_CARD_PADDING,
    flexDirection: 'row',
    gap: dimensions[1],
    minWidth: gridSystem.screenGrid.getWidthByColumns(3),
    padding: dimensions[2],
  },
});

export default styles;
