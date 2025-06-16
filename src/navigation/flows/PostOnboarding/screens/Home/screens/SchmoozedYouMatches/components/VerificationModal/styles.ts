import { borderRadii, colors } from '@foundation';
import { StyleSheet, Dimensions } from 'react-native';
const screenWidth = Dimensions.get('window').width;
const styles = StyleSheet.create({
  desc: {
    color: colors.typography.onyx,
  },
  image: {
    alignSelf: 'center',
    aspectRatio: 1,
    borderRadius: borderRadii.full,
    overflow: 'hidden',
    width: 120,
  },

  offlineIcon: {
    aspectRatio: 1,
    bottom: 0,
    height: 32,
    left: (screenWidth - 40) / 2 + 12,
    position: 'absolute',
  },
  text: {
    textAlign: 'center',
  },
  textWrapper: {
    gap: 8,
  },
  wrapper: {
    gap: 24,
    paddingHorizontal: 16,
    paddingVertical: 24,
  },
});

export default styles;
