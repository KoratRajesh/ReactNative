import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  cardsView: {
    flex: 1,
    marginVertical: dimensions[2],
  },
  closeButtonWrap: {
    alignSelf: 'flex-start',
    padding: dimensions[1],
  },
  dataContentStyle: { gap: 12, paddingHorizontal: dimensions[4] },
  footerView: {
    backgroundColor: colors.common.black,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[3],
  },
  headerView: {
    paddingBottom: dimensions[3],
    paddingHorizontal: dimensions[3],
  },
  insideWrapper: {
    width: '100%',
  },
  screenBgGradient: {
    height: '100%',
    position: 'absolute',
    width: '100%',
  },
  wrapper: {
    flex: 1,
  },
});

export default styles;
