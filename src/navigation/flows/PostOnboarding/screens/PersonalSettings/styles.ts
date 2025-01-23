import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  accountActions: {
    gap: dimensions[5],
  },
  altEmail: { color: colors.typography.onyx },
  bottomContainer: {
    alignItems: 'center',
    gap: dimensions[2],
    paddingVertical: dimensions[12],
  },
  card: {
    backgroundColor: colors.common.white,
    borderRadius: dimensions[3],
    gap: dimensions[5],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[4],
  },
  headerRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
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
  sectionTitle: { color: colors.primary.blueShadesBlue_4 },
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
