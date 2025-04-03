import {
  borderRadii,
  borderWidths,
  dimensions,
  textVariants,
} from '@foundation';

import { StyleSheet } from 'react-native';

const MAX_LINES = 5;
const INITIAL_FIELD_CHILD_HEIGHT = dimensions[8];

const inputTextVariant = textVariants['b1-m'];
const inputPlaceholderVariant = textVariants['b1-m'];

const EMPTY_BOX_RADIUS = borderRadii['2xl'];
const EMPTY_BOX_PADDING = dimensions[2];
const NON_EMPTY_BOX_RADIUS = borderRadii['xl'];
const NON_EMPTY_BOX_PADDING = dimensions[3];

const styles = StyleSheet.create({
  box: {
    borderRadius: EMPTY_BOX_RADIUS,
    borderWidth: borderWidths['normal'],
    flex: 1,
    paddingHorizontal: EMPTY_BOX_PADDING,
  },
  boxContent: {
    flexDirection: 'row',
    gap: dimensions[3],
    paddingVertical: dimensions[2],
    width: '100%',
  },
  emptyLeftSlotBox: { paddingHorizontal: NON_EMPTY_BOX_PADDING },
  focusedBoxContent: { gap: dimensions[2.5] },
  input: {
    fontFamily: 'GT-Maru-Medium',
    fontSize: 14,
    lineHeight: 22,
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
    marginLeft: dimensions[2],
    paddingBottom: dimensions[1],
  },
  lessRoundedBox: {
    borderRadius: NON_EMPTY_BOX_RADIUS,
    paddingHorizontal: NON_EMPTY_BOX_PADDING,
  },
  nonReplyInputWrapper: { minHeight: INITIAL_FIELD_CHILD_HEIGHT },
  replyBox: {
    paddingBottom: dimensions[2],
    paddingTop: dimensions[3],
  },
  sendButton: { alignSelf: 'center' },
});

export default styles;
