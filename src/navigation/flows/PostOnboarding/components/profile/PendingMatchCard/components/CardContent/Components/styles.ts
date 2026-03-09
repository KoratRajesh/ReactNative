import { Dimensions, StyleSheet } from 'react-native';
import { colors, dimensions } from '@foundation';

export const styles = StyleSheet.create({
  blueGradient: {
    bottom: 0,
    flex: 1,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  cardBackground1: {
    borderRadius: 16,
    borderWidth: 1.6,
    bottom: 12,
    left: dimensions[8],
    position: 'absolute',
    right: dimensions[8],
    top: 12,
    transform: [{ rotate: '8deg' }],
  },
  cardBackground2: {
    borderRadius: 16,
    borderWidth: 1.6,
    bottom: 12,
    left: dimensions[6],
    position: 'absolute',
    right: dimensions[6],
    top: 12,
    transform: [{ rotate: '4deg' }],
  },
  cardMain: {
    backgroundColor: colors.background.white,
    borderRadius: 16,
    borderWidth: 1.6,
    gap: dimensions[3],
    minHeight: 116,
    overflow: 'hidden',
    width: '100%',
  },
  complimentRow: {
    alignItems: 'center',
    alignSelf: 'flex-end',
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'center',
  },
  container: {
    paddingHorizontal: dimensions[4],
    paddingVertical: 12,
  },
  divider: {
    backgroundColor: colors.greenShades.greenDull2,
    height: 1.2,
  },
  dividerWrapper: {},
  dot: {
    borderRadius: 2.21,
    width: 11.06,
  },
  dotsContainer: {
    alignItems: 'center',
    justifyContent: 'flex-start',
    marginRight: dimensions[3],
  },
  greenGradient: {
    borderRadius: 16,
    bottom: 0,
    flex: 1,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  responseText: {
    maxWidth: Dimensions.get('window').width * 0.75,
  },
  rowContainer: {
    flexDirection: 'row',
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[4],
  },
  textContentContainer: {
    gap: dimensions[2],
  },
});
