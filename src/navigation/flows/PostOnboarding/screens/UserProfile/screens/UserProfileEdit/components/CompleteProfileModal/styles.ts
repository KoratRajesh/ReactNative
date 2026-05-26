import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bgWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.common.black,
    flex: 1,
    opacity: 0.7,
  },
  headerWrapper: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: 12,
    flexDirection: 'row',
    gap: 8,
    padding: 8,
  },
  infoInsideWrap: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  infoText: { color: colors.typography.vampireBlack },
  infoWrapper: { flex: 1, gap: 4 },
  innerWrapper: {
    alignSelf: 'center',
    backgroundColor: colors.common.white,
    borderRadius: 20,
    gap: 12,
    maxHeight: '75%',
    paddingHorizontal: 16,
    paddingTop: 16,
    width: '100%',
  },
  leadingIcon: {
    height: 16,
    width: 16,
  },
  rowWrapper: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 12,
    marginVertical: 16,
  },
  titleText: {
    color: colors.typography.vampireBlack,
    flex: 1,
  },
  wrapper: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: dimensions[5],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
