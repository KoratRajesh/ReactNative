import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  spotifyContainer: {
    alignItems: 'center',
    backgroundColor: colors._newColors.common.white,
    borderRadius: dimensions[3],
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[2],
  },
  spotifyIcon: { height: dimensions[6], width: dimensions[6] },
  spotifyTitle: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  },
});

export default styles;
