import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  crossIcon: { marginLeft: 'auto' },
  ctaIcon: { aspectRatio: 1, height: dimensions[8] },
  ctaText: { color: colors.primary.yaleBlue, flex: 1 },
  ctaWrapper: {
    alignItems: 'center',
    backgroundColor: colors.greenShades.gShadesGreen_8,
    borderColor: colors.greenShades.greenDull1,
    borderRadius: 8,
    borderStyle: 'dashed',
    borderWidth: 1.2,
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  infoIcon: { transform: [{ scaleY: -1 }] },
  infoText: { flex: 1 },
  infoWrapper: {
    alignItems: 'flex-start',
    borderColor: colors.divider.dividerWhiteDiv,
    borderRadius: 20,
    borderWidth: 1.2,
    flexDirection: 'row',
    gap: 8,
    padding: 8,
  },
  linkText: {
    color: colors.primary.yaleBlue,
    flex: 1,
    textDecorationLine: 'underline',
  },
  modalHeader: {
    marginBottom: 16,
    textAlign: 'center',
  },
  modalHelperText: {
    color: colors.typography.onyx,
    textAlign: 'center',
  },
  modalImage: {
    aspectRatio: 1,
    width: '100%',
  },
  modalWrapper: {
    gap: 12,
    paddingBottom: 24,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  wrapper: {
    gap: 20,
  },
});

export default styles;
