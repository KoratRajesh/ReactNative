import { StyleSheet } from 'react-native';
import { colors } from '@foundation';

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderColor: colors.divider.dividerWhiteDiv,
    borderRadius: 12,
    borderWidth: 1.2,
    flexDirection: 'row',
    gap: 12,
    overflow: 'hidden',
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  description: {
    color: colors.typography.onyx,
  },
  footerButton: {
    alignItems: 'center',
    flexDirection: 'row',
    paddingVertical: 4,
  },
  header: {
    textAlign: 'center',
  },
  heading: {
    color: colors.typography.vampireBlack,
  },
  iconContainer: {
    alignItems: 'center',
    backgroundColor: colors.monoVariants.chillGrey_1,
    borderRadius: 12,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  text: { color: colors.primary.yaleBlue },
  textContainer: {
    flex: 1,
    gap: 4,
    justifyContent: 'center',
  },
  wrapperContainer: {
    alignContent: 'center',
    alignItems: 'center',
    gap: 20,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
});

export default styles;
