import { ToastConfig } from 'react-native-toast-message';
import StyledText from '../StyledText';
import { Image } from 'expo-image';
import { Dimensions, StyleSheet, View } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';

const toastConfig: ToastConfig = {
  tomatoToast: ({ text1, props }) => (
    <View style={{ height: 60, width: '100%', backgroundColor: colors.white }}>
      <StyledText>{text1}</StyledText>
      <StyledText>{props.uuid}</StyledText>
    </View>
  ),
  customToast: ({ text1, props }) => (
    <View style={styles.wrapper}>
      <View style={styles.imageWrapper}>
        <Image source={props.imageSource} style={styles.image} />
      </View>
      <StyledText style={styles.label} variant="b1-m">
        {text1}
      </StyledText>
    </View>
  ),
  successToast: ({ text1, text2 }) => (
    <View style={styles.successWrapper}>
      <View style={styles.imageWrapper}>
        <Image
          source={require('@assets/images/toast/success-toast.webp')}
          style={styles.successImage}
        />
      </View>
      <View style={{ flex: 1 }}>
        <StyledText style={styles.label} variant="b1-m">
          {text1}
        </StyledText>
        <View style={{ height: 4 }} />
        <StyledText style={styles.label} variant="b2-m">
          {text2}
        </StyledText>
      </View>
    </View>
  ),
  warningToast: ({ text1 }) => (
    <View style={styles.warningWrapper}>
      <View style={styles.imageWrapper}>
        <Image
          source={require('@assets/images/toast/warning-toast.webp')}
          style={styles.successImage}
        />
      </View>
      <View style={{ flex: 1 }}>
        <StyledText numberOfLines={2} style={styles.label} variant="b1-m">
          {text1}
        </StyledText>
        {/* <View style={{ height: 4 }} />
        <StyledText style={styles.label} variant="b2-m">
          {text2}
        </StyledText> */}
      </View>
    </View>
  ),
};

const styles = StyleSheet.create({
  image: {
    aspectRatio: 1 / 1,
    height: dimensions[7],
  },
  imageWrapper: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    aspectRatio: 1 / 1,
    justifyContent: 'center',
    width: dimensions[9],
  },
  label: {
    color: colors.vampireBlack,
    flex: 1,
  },
  successImage: {
    aspectRatio: 1 / 1,
    height: dimensions[8],
  },
  successWrapper: {
    alignContent: 'center',
    alignItems: 'center',

    backgroundColor: colors.white,
    borderRadius: borderRadii.sm,
    flexDirection: 'row',
    gap: dimensions[3],

    marginHorizontal: dimensions[4],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[3],
    shadowOffset: {
      height: 0,
      width: 0,
    },
    shadowOpacity: 0.5,
    shadowRadius: 4,
    width: Dimensions.get('window').width - dimensions[8],
  },
  warningWrapper: {
    alignContent: 'center',
    alignItems: 'center',

    backgroundColor: colors.white,
    borderRadius: borderRadii.sm,
    flexDirection: 'row',
    gap: dimensions[3],

    marginHorizontal: dimensions[4],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[3],
    shadowOffset: {
      height: 0,
      width: 0,
    },
    shadowOpacity: 0.5,
    shadowRadius: 4,
    width: Dimensions.get('window').width - dimensions[8],
  },
  wrapper: {
    alignContent: 'center',
    alignItems: 'center',

    backgroundColor: colors.white,
    borderRadius: borderRadii.sm,
    flexDirection: 'row',
    gap: dimensions[3],
    height: 60,
    marginHorizontal: dimensions[4],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[3],
    shadowOffset: {
      height: 0,
      width: 0,
    },
    shadowOpacity: 0.5,
    shadowRadius: 4,
    width: Dimensions.get('window').width - dimensions[8],
  },
});

export default toastConfig;
