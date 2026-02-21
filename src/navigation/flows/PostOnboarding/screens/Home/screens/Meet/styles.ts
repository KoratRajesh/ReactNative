import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bgOverlay: StyleSheet.absoluteFillObject,
  contentWrapper: {
    flex: 1,
  },
  curatedTitleText: {
    textAlign: 'center',
  },
  curatedTitleWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'center',
    marginTop: dimensions[2],
  },
  footerUpdateText: {
    color: colors.typography.typoSecondary,
    marginBottom: dimensions[8],
    paddingHorizontal: dimensions[10],
    textAlign: 'center',
  },
  footerWrapper: {
    paddingHorizontal: dimensions[5],
  },
  header: {
    alignItems: 'center',
  },
  headerWrapper: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: dimensions[2],
    width: '100%',
  },
  headingWrapper: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    paddingBottom: dimensions[5],
  },
  leftLeaf: {
    height: 20,
    width: 8,
  },
  listContent: {
    gap: dimensions[6],
    paddingBottom: dimensions[20],
  },
  listWrapper: {
    flex: 1,
    gap: dimensions[5],
  },
  microIconWrapper: {
    alignItems: 'center',
    aspectRatio: 1,
    borderColor: colors.common.white_11,
    borderRadius: borderRadii.full,
    borderWidth: 1.2,
    bottom: 12,
    height: dimensions[8],
    justifyContent: 'center',
    position: 'absolute',
    right: 20,
  },
  religiousBeliefs: { alignSelf: 'center', aspectRatio: 1, height: 52 },
  rightLeaf: {
    height: 20,
    transform: [{ scaleX: -1 }],
    width: 8,
  },
  wrapper: {
    flex: 1,
  },
});

export default styles;
