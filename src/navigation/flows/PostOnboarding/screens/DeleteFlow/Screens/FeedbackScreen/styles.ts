import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  centerText: {
    textAlign: 'center',
  },
  commonWrapperStyle: {
    backgroundColor: colors.common.white,
    borderRadius: 20,
    gap: dimensions[3],
    paddingHorizontal: 16,
    paddingVertical: 20,
    width: '100%',
  },
  descText: {
    color: colors.typography.onyx,
    marginBottom: 12,
    textAlign: 'center',
  },
  divider: {
    backgroundColor: colors.divider.dividerWhiteDiv,
    height: 1.2,
    width: '100%',
  },
  divider1: {
    backgroundColor: colors.divider.dividerWhiteDiv,
    height: 1.2,
    marginBottom: 12,
    marginTop: 12,
  },
  dividerRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'space-between',
    marginVertical: 24,
  },
  feedbackReceived: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderRadius: 12,
    gap: dimensions[6],
    marginTop: 12,
    padding: 16,
    width: '100%',
  },
  feedbackReceivedText: {
    color: colors.typography.vampireBlack,
    textAlign: 'center',
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
    marginBottom: dimensions[3],
  },
  imageWrapper: {
    height: 92,
    width: 92,
  },
  infoContainer: {
    alignItems: 'center',
    backgroundColor: colors.monoVariants.chillGrey_1,
    borderRadius: 12,
    flexDirection: 'row',
    gap: 8,
    padding: 12,
  },
  matchesInfoContainer: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    gap: 8,
  },
  onyxText: {
    color: colors.typography.onyx,
    textAlign: 'center',
  },
  wrapper: {
    borderRadius: 20,
    gap: 12,
    marginTop: 12,
    width: '100%',
  },
});

export default styles;
