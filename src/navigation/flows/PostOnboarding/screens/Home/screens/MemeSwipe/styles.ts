import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  bar: {
    backgroundColor: colors.primary.yaleBlue,
    borderRadius: borderRadii['xs'],
    borderWidth: borderWidths.zero,
    height: '100%',
    left: 0,
    position: 'absolute',
    top: 0,
    width: 0,
  },
  contentWrapper: {
    flex: 1,
  },
  deleteButton: {
    padding: dimensions[5],
  },
  emptyBar: {
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.lg,
    borderWidth: borderWidths.zero,
    height: '100%',
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
    width: '100%',
  },
  headerIcon: {
    aspectRatio: 1 / 1,
    height: dimensions[4.5],
  },
  headerText: { flex: 1 },
  inviteHeader: {
    alignContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[4],
  },
  logo: {
    aspectRatio: 172 / 48,
    width: dimensions[36],
  },

  progressWrapper: {
    borderRadius: borderRadii['xs'],
    flex: 1,
    height: dimensions[1.5],
    maxHeight: dimensions[1.5],
    overflow: 'hidden',
    position: 'relative',
  },

  reasons: {
    flexDirection: 'row',
    gap: dimensions[2],
    marginLeft: dimensions[4],
  },

  reasonsContainer: { gap: dimensions[5] },

  screenBgBottom: {
    height: '50%',
  },
  screenBgTop: {
    alignItems: 'center',
    height: '60%',
    justifyContent: 'flex-end',
  },
  screenBgWrap: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  wrapper: {
    flex: 1,
    padding: dimensions[2],
  },
});

export default styles;
