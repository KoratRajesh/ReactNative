import { StyleSheet } from 'react-native';

import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  gridSystem,
  stroke,
  textVariants,
} from '@foundation';

const MAX_LINES = 5;
const INITIAL_FIELD_CHILD_HEIGHT = dimensions[8];

const inputTextVariant = textVariants['b2-m'];
const inputPlaceholderVariant = textVariants['b1-m'];

const EMPTY_BOX_RADIUS = borderRadii['2xl'];
const EMPTY_BOX_PADDING = dimensions[2];
const NON_EMPTY_BOX_RADIUS = borderRadii['xl'];
const NON_EMPTY_BOX_PADDING = dimensions[3];

const styles = StyleSheet.create({
  box: {
    borderRadius: EMPTY_BOX_RADIUS,
    borderWidth: borderWidths['normal'],
    paddingHorizontal: EMPTY_BOX_PADDING,
  },
  boxContent: {
    flexDirection: 'row',
    gap: dimensions[3],
    paddingVertical: dimensions[2],
    width: '100%',
  },
  divider: {
    backgroundColor: colors.chillGrey2,
    height: stroke['sm'],
    width: '100%',
  },
  focusedBoxContent: { gap: dimensions[2.5] },
  imageIcon: {
    aspectRatio: 1 / 1,
    height: dimensions[5],
  },
  imageIconWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[4],
    paddingHorizontal: dimensions[1],
  },
  input: {
    ...inputTextVariant,
    maxHeight:
      MAX_LINES * inputTextVariant.lineHeight +
      (inputTextVariant.lineHeight - inputTextVariant.fontSize),
    paddingBottom: 0,
    paddingTop: 0,
  },
  inputPlaceholder: {
    ...inputPlaceholderVariant,
    lineHeight: inputPlaceholderVariant.fontSize,
    paddingBottom: 0,
    paddingTop: 0,
  },
  inputWrapper: {
    flex: 1,
    justifyContent: 'center',
  },
  lessRoundedBox: {
    borderRadius: NON_EMPTY_BOX_RADIUS,
    paddingHorizontal: NON_EMPTY_BOX_PADDING,
  },
  nonReplyInputWrapper: { minHeight: INITIAL_FIELD_CHILD_HEIGHT },
  replyAndDividerWrapper: { gap: dimensions[3] },
  replyBox: {
    paddingBottom: dimensions[2],
    paddingTop: dimensions[3],
  },
  sendButton: { alignSelf: 'center' },
  wrapper: { paddingHorizontal: gridSystem.screenGrid.horizontalPadding },
});

export default styles;
