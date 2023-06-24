import { StyleSheet } from 'react-native';

import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  recommendText: { color: colors.onyxBlue },
  sliderView: {
    gap: dimensions[4],
  },
  switchView: {
    alignItems: 'center',
    backgroundColor: colors.transparent,
    flexDirection: 'row',
    gap: dimensions[7],
    justifyContent: 'space-between',
    marginTop: dimensions[6],
  },
  textContainer: {
    flex: 0.8, // 80% width
  },
  wrapper: { gap: dimensions[3] },
});

export default styles;
