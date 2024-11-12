import { colors, dimensions } from '@foundation';
import { StyleSheet, ViewStyle } from 'react-native';

const commonBoxWrapper: ViewStyle = {
  alignItems: 'center',
  borderColor: colors.divider.dividerBlueDiv,
  borderRadius: dimensions[3],
  borderWidth: 1.2,
  flexDirection: 'row',
  gap: dimensions[2],
  justifyContent: 'space-between',
  padding: dimensions[3],
};

const styles = StyleSheet.create({
  answersWrapper: {
    backgroundColor: colors.common.white,
    borderRadius: dimensions[4],
    gap: dimensions[3],
    paddingBottom: dimensions[5],
    paddingHorizontal: dimensions[4],
    paddingTop: dimensions[4],
  },
  buttonWrapper: {
    backgroundColor: colors.common.white,
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[3],
  },
  chatWithUsContainer: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: 16,
    borderWidth: 1.2,
    gap: 20,
    paddingHorizontal: 12,
    paddingVertical: 20,
  },
  editIcon: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 4,
  },
  headerWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
  },
  helpline: {
    height: 16,
    width: 16,
  },
  innerWrapper: {
    gap: dimensions[7],
    paddingBottom: dimensions[10],
  },
  queryContainer: {
    gap: dimensions[4],
  },
  questionWrapper: {
    ...commonBoxWrapper,
    backgroundColor: colors.primary.blueShadesBlue_10,
  },
  wrapper: {
    flex: 1,
    gap: dimensions[3],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
