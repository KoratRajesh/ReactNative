import { colors, dimensions, gridSystem, GTMaruFont } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bottomInfo: {
    color: colors.typography.onyx,
    textAlign: 'center',
  },
  buttonWrapper: {
    alignContent: 'center',
    backgroundColor: colors.common.white,
    gap: dimensions[5],
    justifyContent: 'center',
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[3],
  },
  checkBoxWrap: {
    alignItems: 'center',
    aspectRatio: 1,
    borderRadius: dimensions[1.5],
    height: dimensions[5],
    justifyContent: 'center',
  },
  contentContainerStyle: {
    gap: dimensions[3],
    paddingBottom: 30,
  },
  faqText: {
    fontFamily: GTMaruFont.Medium,
    fontSize: 14,
    lineHeight: 18,
    marginBottom: 4,
    textAlign: 'left',
  },
  guidlineCheckbox: { flexDirection: 'row', gap: 8 },
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
  },
  headerText: {
    flex: 1,
    textAlign: 'left',
  },
  image: {
    alignSelf: 'center',
    aspectRatio: 40 / 33,
    height: dimensions[10],
  },
  innerWrapper: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: dimensions[5],
  },
  li: {
    fontFamily: GTMaruFont.Medium,
    fontSize: 14,
    lineHeight: 18,
    marginBottom: 10,
  },
  listHeaderComponent: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  ol: {
    fontFamily: GTMaruFont.Medium,
    fontSize: 14,
    lineHeight: 18,
    marginBottom: 0,
    paddingLeft: 16,
  },
  span: {
    color: colors.typography.vampireBlack,
    fontFamily: GTMaruFont.Medium,
    fontSize: 14,
    lineHeight: 18,
  },
  wrapper: {
    flex: 1,
  },
});

export { styles };
