import { borderRadii, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { Dimensions, StyleSheet } from 'react-native';
const { width, height } = Dimensions.get('window');

const styles = StyleSheet.create({
  backgroundOverlay: {
    alignItems: 'center',
    backgroundColor: colors.primary.greenPrimary,
    borderRadius: 16,
    flex: 1,
    justifyContent: 'center',
  },
  bottomSection: {
    alignItems: 'center',
    marginTop: 16,
  },
  button: {
    alignItems: 'center',
    backgroundColor: colors.primary.yaleBlue,
    borderRadius: 8,
    flex: 1,
    marginHorizontal: 8,
    paddingVertical: 12,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  buttonText: {
    color: colors.typography.tDisabled,
  },
  buttonWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    flex: 1,
    gap: dimensions[3],
    justifyContent: 'center',
  },
  card: {
    backgroundColor: colors.greenShades.gShadesGreen_1,
    borderRadius: 16,
    elevation: 10,
    height: height / 2,
    overflow: 'hidden',
    padding: 16,
    shadowColor: colors.common.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    width: width * 0.85,
  },
  container: {
    // alignItems: 'center',
    // flex: 1,
    // justifyContent: 'center',
  },
  mainText: {
    color: colors.common.white,
    paddingHorizontal: 16,
    textAlign: 'center',
  },
  pipe: {
    borderColor: colors.common.white + convertBase100ToHex(10),
    borderRadius: borderRadii.full,
    borderWidth: 1,
    height: dimensions[5],
  },
  positiveButton: {
    backgroundColor: colors.red,
  },
  positiveButtonText: {
    fontWeight: 'bold',
  },
  topIcon: {
    height: 40,
    left: 16,
    position: 'absolute',
    resizeMode: 'contain',
    top: 16,
    width: 40,
  },
  wrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[6],
    justifyContent: 'space-between',
    width: '100%',
  },
});

export default styles;
