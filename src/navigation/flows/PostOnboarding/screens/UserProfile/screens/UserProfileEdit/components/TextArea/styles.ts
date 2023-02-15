import { StyleSheet } from 'react-native';
import {
  borderRadii,
  colors,
  dimensions,
  gridSystem,
  textVariants,
} from '@schmoozedating/oasis/foundation';

const TEXT_STYLE = textVariants['b1-m'];
const NO_OF_LINES = 4;

const styles = StyleSheet.create({
  input: {
    ...TEXT_STYLE,
    justifyContent: 'flex-start',
    marginTop: 0,
    minHeight: NO_OF_LINES * TEXT_STYLE.lineHeight,
    paddingTop: 0,
  },
  label: { color: colors.trexPurple },
  labelWrapper: {
    backgroundColor: colors.white,
    borderRadius: borderRadii['xs'],
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[2],
  },
  wrapper: {
    backgroundColor: colors.titanPurple,
    borderRadius: borderRadii['lg'],
    gap: dimensions[4],
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
    paddingVertical: dimensions[5],
    width: '100%',
  },
});

export default styles;
