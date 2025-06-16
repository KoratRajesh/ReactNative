import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bottomContainer: {
    flexDirection: 'row',
    gap: 4,
    paddingBottom: 32,
    paddingHorizontal: 20,
  },
  cardTopImage: { alignSelf: 'center', height: 90, width: 124 },
  cardWrapper: {
    backgroundColor: colors.common.white,
    borderRadius: 20,
    gap: 32,
    padding: 16,
  },
  infoIcon: {
    alignSelf: 'flex-start',
    transform: [{ scaleY: -1 }],
  },
  innerWrapper: { flex: 1, justifyContent: 'center' },
  textCenter: { textAlign: 'center' },
  textOnyx: { color: colors.typography.onyx },
  textWrapper: { gap: 12 },
  topText: { alignSelf: 'center', paddingVertical: 12 },
  wrapper: {
    flex: 1,
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
