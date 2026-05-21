import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';

const styles = StyleSheet.create({
  chatInputWrapper: {
    paddingBottom: 24,
    paddingHorizontal: 8,
    paddingTop: 8,
    width: '100%',
  },
  deleteBadgeWrapper: {
    alignItems: 'center',
    height: '100%',
    justifyContent: 'center',
    position: 'absolute',
    width: '100%',
  },
  deleteOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.common.black + convertBase100ToHex(40),
  },
  flatListWrapper: {
    marginBottom: 12,
    paddingHorizontal: 16,
  },
  fullSize: {
    height: '100%',
    width: '100%',
  },
  inputRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  mainImage: {
    flex: 1,
  },
  sendIcon: {
    aspectRatio: 1,
    height: dimensions[6],
  },
  thumbnailWrapper: {
    borderRadius: borderRadii.sm,
    borderWidth: 0.82,
    height: 60,
    marginRight: 8,
    overflow: 'hidden',
    width: 60,
  },
  viewOnceButton: {
    alignSelf: 'center',
    padding: 4,
  },
  viewOnceText: {
    fontSize: 14,
    fontWeight: '700',
  },
  wrapper: {
    flex: 1,
  },
});

export default styles;
