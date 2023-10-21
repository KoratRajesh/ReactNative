import { ToastConfig } from 'react-native-toast-message';
import StyledText from '../StyledText';
import FastImage from 'react-native-fast-image';
import { Dimensions, Image, Pressable, StyleSheet, View } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';
import { TextButton } from '../Button';
import { ForwardIcon } from '../Icon';
import { convertBase100ToHex } from '@utils';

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
        <FastImage source={props.imageSource} style={styles.image} />
      </View>
      <StyledText numberOfLines={2} style={styles.label} variant="b1-m">
        {text1}
      </StyledText>
    </View>
  ),
  successToast: ({ text1, text2 }) => (
    <View style={styles.successWrapper}>
      <View style={styles.imageWrapper}>
        <FastImage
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
        <FastImage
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
  schmoozedYouToast: ({ props }) => (
    <Pressable
      style={styles.schmoozedYouWrapper}
      onPress={() => props.onPressView()}
    >
      <Image
        blurRadius={50}
        source={{
          uri: props.profilePicUrl as string,
        }}
        style={{
          height: '100%',
          aspectRatio: 1,
          borderBottomLeftRadius: 10,
          borderTopLeftRadius: 10,
        }}
      />
      <View
        style={{
          gap: 4,
          padding: 4,

          justifyContent: 'center',
        }}
      >
        <StyledText variant="h4">ta-da 🎉</StyledText>
        <StyledText variant="b2-m">Someone schmoozed you</StyledText>
        <TextButton
          icon={<ForwardIcon size={dimensions[2]} />}
          label="View now"
          size="md"
          onPress={() => {
            props.onPressView();
          }}
        />
      </View>
      <View
        style={{
          flex: 1,
        }}
      />
      <FastImage
        resizeMode="contain"
        source={require('@images/toast/schmoozed-stars.webp')}
        style={{
          height: dimensions[9.5],
          width: dimensions[5],
          marginRight: dimensions[2],
          marginTop: dimensions[2],
        }}
      />
    </Pressable>
  ),
  infoToast: ({ props }) => {
    return (
      <View style={styles.infoWrapper}>
        <StyledText style={styles.infoText}>{props.text1}</StyledText>
      </View>
    );
  },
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
  infoText: { color: colors.white },
  infoWrapper: {
    backgroundColor: colors.blueTypo,
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[1],
  },
  label: {
    color: colors.vampireBlack,
    flex: 1,
  },
  schmoozedYouWrapper: {
    backgroundColor: colors.white,
    borderColor: colors.blueB1,
    borderRadius: borderRadii.sm,
    borderWidth: 1.2,
    flexDirection: 'row',
    gap: 12,
    height: 88,
    justifyContent: 'center',
    marginHorizontal: dimensions[4],
    shadowColor: colors.black + convertBase100ToHex(40),
    shadowOffset: {
      height: 2,
      width: 0,
    },
    shadowRadius: 4,
    width: Dimensions.get('window').width - dimensions[8],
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
    // height: 60,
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
