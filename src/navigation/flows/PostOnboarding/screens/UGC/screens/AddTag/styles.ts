import { colors, dimensions, gridSystem } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[4],
    justifyContent: 'flex-start',
    marginBottom: dimensions[3],
    paddingBottom: dimensions[3],
  },
  innerWrapper: {
    flex: 1,
  },
  metaText: {
    color: colors.onyx,
    marginBottom: 8,
    textAlign: 'center',
  },
  topMeme: {
    aspectRatio: 1 / 1,
    borderRadius: dimensions[3],
    justifyContent: 'center',
    width: '100%',
  },
  wrapper: {
    flex: 1,
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
  },
});

export { styles };
