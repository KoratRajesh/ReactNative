import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';
const TEXT_COLOR = '#0F5E92';

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    flex: 1,
    gap: 8,
  },
  headingText: {
    color: colors.onyxBlue,
    flex: 1,
  },
  icon: { aspectRatio: 1, height: dimensions[5] },
  placeholderText: {
    color: TEXT_COLOR,
  },
  text: {
    color: colors.vampireBlack,
  },
  valueText: {
    flex: 1,
    textAlign: 'right',
  },
  valueWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    flex: 0.7,
    gap: 4,
  },
  wrapper: { flexDirection: 'row', gap: 16, paddingVertical: dimensions[5] },
});

export default styles;
