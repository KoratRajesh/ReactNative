import { colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bulb: {
    bottom: -10,
    height: 52,
    opacity: 0.5,
    position: 'absolute',
    right: -20,
    width: 65,
  },
  guideWrapper: {
    flexDirection: 'row',
    gap: 12,
    padding: 12,
  },
  wrapper: {
    backgroundColor: colors.white,
    borderRadius: 12,
    elevation: 6,
    shadowColor: colors.black,
    shadowOffset: { height: 0, width: 0 },
    shadowOpacity: 0.1,
  },
});

export default styles;
