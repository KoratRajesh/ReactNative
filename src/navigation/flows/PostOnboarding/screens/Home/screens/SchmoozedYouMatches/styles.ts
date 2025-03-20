import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  contentContainerStyle: {
    paddingHorizontal: dimensions[4],
  },
  countWrapper: {
    marginBottom: dimensions[2],
    marginTop: dimensions[4],
    paddingHorizontal: dimensions[5],
  },
  filterWrapper: {
    paddingHorizontal: 20,
  },
  firstMatchTipWrapper: {
    bottom: 20,
    position: 'absolute',
    width: '100%',
    zIndex: 2,
  },
  lottie: {
    alignSelf: 'center',
    aspectRatio: 1,
    height: dimensions[10],
  },
  sectionContainer: {
    flexDirection: 'row',
  },
  sectionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
    marginBottom: dimensions[1],
    marginLeft: dimensions[5],
    marginTop: dimensions[4],
  },
  wrapper: {
    flex: 1,
  },
});

export default styles;
