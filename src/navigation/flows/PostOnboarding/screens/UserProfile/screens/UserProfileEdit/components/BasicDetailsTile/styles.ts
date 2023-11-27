import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';
const TEXT_COLOR = '#0F5E92';
const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: 4,
  },
  headingText: {
    color: colors.onyxBlue,
  },
  icon: { aspectRatio: 1, height: dimensions[4.5] },
  placeholderText: {
    color: TEXT_COLOR,
  },
  text: {
    color: colors.vampireBlack,
  },
  valueText: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
    maxWidth: '35%',
  },
  wrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    flex: 1,
    paddingVertical: dimensions[5],
  },
});

export default styles;
