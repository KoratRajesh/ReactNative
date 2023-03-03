import { StyleSheet } from 'react-native';

import {
  borderRadii,
  borderWidths,
  dimensions,
  gridSystem,
  textVariants,
} from '@foundation';

const MAX_LINES = 5;
const INITIAL_FIELD_CHILD_HEIGHT = dimensions[8];

const inputTextVariant = textVariants['b2-m'];

const styles = StyleSheet.create({
  box: {
    borderRadius: borderRadii['2xl'],
    borderWidth: borderWidths['normal'],
    paddingHorizontal: dimensions[2],
  },
  boxContent: {
    flexDirection: 'row',
    gap: dimensions[3],
    paddingVertical: dimensions[2],
    width: '100%',
  },
  focusedBox: { paddingHorizontal: dimensions[3] },
  imageIcon: {
    aspectRatio: 1 / 1,
    width: dimensions[5],
  },
  imageIconWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[4],
    paddingHorizontal: dimensions[1],
  },
  input: {
    ...inputTextVariant,
    flex: 1,
    maxHeight:
      MAX_LINES * inputTextVariant.lineHeight +
      (inputTextVariant.lineHeight - inputTextVariant.fontSize),
    minHeight: INITIAL_FIELD_CHILD_HEIGHT,

    // Added as a hack to make text appear vertically center aligned inside textbox.
    // TODO: See if the hack is needed in Android.
    paddingBottom: inputTextVariant.lineHeight - inputTextVariant.fontSize,
  },
  inputPlaceholder: {
    ...textVariants['b1-m'],
    flex: 1,
    minHeight: INITIAL_FIELD_CHILD_HEIGHT,
  },
  nonEmptyBox: { borderRadius: borderRadii['xl'] },
  sendButton: { alignSelf: 'center' },
  wrapper: { paddingHorizontal: gridSystem.screenGrid.horizontalPadding },
});

export default styles;
