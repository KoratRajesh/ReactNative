import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  badge: {
    borderRadius: borderRadii.full,
    bottom: -75,
    height: 120,
    position: 'absolute',
    width: 120,
  },
  headerWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: dimensions[8],
    position: 'relative',
  },
  image: {
    aspectRatio: 107 / 114,
    borderColor: colors._newColors.background.tidalGreen,
    borderRadius: dimensions[6],
    borderWidth: dimensions[2],
    height: 228,
  },
  metaText: { marginTop: 60, textAlign: 'center' },
  progressWrapper: {
    alignItems: 'center',
    backgroundColor: colors._newColors.greenShades.matchRecCard,
    borderRadius: 40,
    flexDirection: 'row',
    gap: 8,
    padding: 8,
  },
  ringView: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  superlikeWrapper: {
    flexDirection: 'row',
    gap: dimensions[3],
    justifyContent: 'center',
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[5],
    width: '100%',
  },
  wrapper: {
    flex: 1,
    gap: dimensions[10],
  },
});

export default styles;
