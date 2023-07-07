import { colors, dimensions, gridSystem } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  addTagMetaText: {
    color: colors.onyxBlue,
    marginBottom: dimensions[3],
  },
  addTagSection: {
    flexDirection: 'column',
    gap: dimensions[2],
    justifyContent: 'flex-start',
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
  },
  crossButton: {
    position: 'absolute',
    right: -5,
    top: -8,
  },
  footer: {
    backgroundColor: colors.cardColor,
    gap: dimensions[2],
    paddingBottom: dimensions[7],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[3],
  },

  footerText: { textAlign: 'center' },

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
  memeContainer: {
    flexDirection: 'column',
    gap: dimensions[2],
    paddingHorizontal: dimensions[11],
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
