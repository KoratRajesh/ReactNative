import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions, textVariants } from '@foundation';

const TEXT_STYLE = textVariants['b1-m'];
const NO_OF_LINES = 2;

const styles = StyleSheet.create({
  iconView: { justifyContent: 'flex-start' },
  input: {
    ...TEXT_STYLE,
    flex: 1,
    marginTop: 0,
    maxHeight: (NO_OF_LINES + 1) * TEXT_STYLE.lineHeight,
    minHeight: NO_OF_LINES * TEXT_STYLE.lineHeight,
    paddingTop: 0,
  },
  wrapper: {
    backgroundColor: colors.coolMint4,
    borderRadius: borderRadii['xs'],
    flexDirection: 'row',
    flex: 1,
    gap: dimensions[2],
    padding: dimensions[3],
  },
});

export default styles;
