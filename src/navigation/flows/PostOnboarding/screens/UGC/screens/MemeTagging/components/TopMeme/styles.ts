import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  crossButton: {
    position: 'absolute',
    right: -5,
    top: -8,
  },

  memeContainer: {
    flexDirection: 'column',
    gap: dimensions[2],
    marginVertical: dimensions[2],
    paddingHorizontal: dimensions[16],
  },
  metaText: {
    color: colors._newColors.typography.vampireBlack,
    marginBottom: 8,
    textAlign: 'center',
  },
  topMeme: {
    aspectRatio: 1 / 1,
    borderRadius: dimensions[3],
    justifyContent: 'center',
    width: '100%',
  },
});

export { styles };
