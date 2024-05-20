import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions, textVariants } from '@foundation';

const TEXT_STYLE = textVariants['b1-m'];
const NO_OF_LINES = 2;

const styles = StyleSheet.create({
  iconView: { justifyContent: 'flex-end' },
  input: {
    ...TEXT_STYLE,
    flex: 1,
    height: NO_OF_LINES * TEXT_STYLE.lineHeight,
    marginTop: 0,
    // maxHeight: (NO_OF_LINES + 1) * TEXT_STYLE.lineHeight,
    paddingTop: 0,
  },
  wrapper: {
    backgroundColor: colors._newColors.primary.blueShadesBlue_10,
    borderRadius: borderRadii['xs'],
    flexDirection: 'row',
    flex: 1,
    gap: dimensions[2],
    padding: dimensions[3],
  },
});

export default styles;
