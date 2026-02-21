import { colors, dimensions } from '@foundation';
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
    gap: dimensions[3],
    justifyContent: 'space-between',
    marginBottom: dimensions[2],
    paddingLeft: dimensions[5],
    paddingRight: dimensions[3],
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
  meetIcon: {
    bottom: dimensions[6],
    height: dimensions[11],
    opacity: 0.5,
    position: 'absolute',
    right: dimensions[5],
    width: dimensions[13],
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
