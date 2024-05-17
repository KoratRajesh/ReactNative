import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  accountActions: {
    gap: dimensions[5],
  },
  altEmail: { color: colors._newColors.typography.onyx },
  bottomContainer: {
    alignItems: 'center',
    gap: dimensions[2],
    paddingVertical: dimensions[12],
  },
  card: {
    backgroundColor: colors._newColors.common.white,
    borderRadius: dimensions[3],
    gap: dimensions[5],
    padding: dimensions[4],
  },
  emailWrapper: {
    alignItems: 'center',
    backgroundColor: colors.blueL5,
    borderColor: colors.blueL3,
    borderRadius: 12,
    borderWidth: 1.2,
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'space-between',
    padding: 12,
  },
  headerRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[4],
    paddingBottom: dimensions[5],
  },
  legal: {
    gap: dimensions[5],
  },
  logo: {
    alignSelf: 'center',
    aspectRatio: 1 / 1,
    position: 'relative',
    width: dimensions[10],
  },
  providerMeta: {
    gap: 12,
  },
  sectionTitle: { color: colors._newColors.primary.blueShadesBlue_4 },
  signout: {
    flexDirection: 'row',
    gap: 6,
  },
  wrapper: {
    flex: 1,
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
