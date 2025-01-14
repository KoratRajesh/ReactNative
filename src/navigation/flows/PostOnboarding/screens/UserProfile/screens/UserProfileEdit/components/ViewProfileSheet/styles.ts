import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  eyeIconWrap: {
    height: 16,
    width: 16,
  },
  header: { alignSelf: 'center', paddingBottom: dimensions[4] },
  headerInfoWrap: {
    backgroundColor: colors.greenShades.matchRecCard,
    borderRadius: 12,
    flexDirection: 'row',
    gap: dimensions[2],
    marginBottom: dimensions[3],
    marginHorizontal: dimensions[5],
    padding: dimensions[2],
  },
  infoText: {
    flex: 1,
  },
  photoDumpEmptyCard: {
    aspectRatio: 0.82,
    backgroundColor: colors.greenShades.matchRecCard,
    borderRadius: 12,
    justifyContent: 'center',
    width: '100%',
  },
  photoDumpText: {
    color: colors.typography.vampireBlack,
  },
  photoDumpView: {
    gap: dimensions[2],
  },
  photoEmptyPlaceholder: {
    color: colors.typography.onyx,
  },
  photoHint: {
    flexDirection: 'row',
    gap: 2,
    justifyContent: 'center',
    marginHorizontal: 16,
  },
  photoPlaceholderWrap: { alignItems: 'center', gap: dimensions[4] },
  wrapper: {
    paddingBottom: dimensions[10],
  },
});

export default styles;
