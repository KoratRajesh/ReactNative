import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bodyText: {
    color: colors.typography.onyx,
    flex: 1,
    textAlign: 'center',
  },
  compIcon: {
    left: 2,
    position: 'absolute',
    top: 3,
  },
  infoTextWrap: {
    flexDirection: 'row',
  },
  lottie: {
    height: 160,
    width: 260,
  },
  wrapper: {
    alignItems: 'center',
    flex: 1,
    gap: dimensions[5],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
