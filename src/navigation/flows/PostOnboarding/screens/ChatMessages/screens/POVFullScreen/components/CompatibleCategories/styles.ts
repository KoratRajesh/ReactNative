import { colors, dimensions } from '@foundation';

import { StyleSheet } from 'react-native';

const bg_color = 'rgba(255, 255, 255, 0.04)';

const styles = StyleSheet.create({
  categoryText: {
    color: colors.background.tidalGreen,
    textAlign: 'center',
  },
  divider: { alignSelf: 'center' },
  leaves: {
    height: 41,
    width: 17,
  },
  tagsWrapper: {
    backgroundColor: bg_color,
    borderRadius: dimensions[3],
    gap: dimensions[2],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[4],
    width: '100%',
  },
  wrapper: {
    alignItems: 'center',
    // flex: 1,
    justifyContent: 'center',
    paddingHorizontal: dimensions[5],
    width: '100%',
  },
});

export default styles;
