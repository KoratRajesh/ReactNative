import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';
const TEXT_COLOR = '#0F5E92';
const styles = StyleSheet.create({
  headingText: {
    color: colors.onyxBlue,
  },
  headingWrapper: {
    flexDirection: 'row',
    flex: 1,
    gap: dimensions[2],
  },
  placeholderText: {
    color: TEXT_COLOR,
  },
  text: {
    color: colors.vampireBlack,
  },
  wrapper: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'space-between',

    paddingVertical: dimensions[5],
  },
});

export default styles;
