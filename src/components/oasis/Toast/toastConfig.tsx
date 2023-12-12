import { ToastConfig } from 'react-native-toast-message';
import StyledText from '../StyledText';
import FastImage from 'react-native-fast-image';
import { Dimensions, Image, Pressable, View } from 'react-native';
import { colors, dimensions } from '@foundation';
import { TextButton } from '../Button';
import { ForwardIcon } from '../Icon';
import styles from './toastStyles';
import { Show } from '@components';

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
      <View
        style={{
          flex: 1,
          alignContent: 'center',
          justifyContent: 'center',
        }}
      >
        <StyledText style={styles.label} variant="b1-m">
          {text1}
        </StyledText>
        <Show when={!!text2 ?? false}>
          <View>
            <View style={{ height: 4 }} />
            <StyledText style={styles.label} variant="b2-m">
              {text2}
            </StyledText>
          </View>
        </Show>
      </View>
    </View>
  ),
  warningToast: ({ text1 }) => (
    <View
      style={{
        backgroundColor: colors.chillGrey1,
        width: Dimensions.get('screen').width - 40,
        paddingHorizontal: dimensions[4],
        paddingVertical: dimensions[3],
        flexDirection: 'row',
        gap: dimensions[3],
        alignItems: 'center',
        borderRadius: dimensions[3],
      }}
    >
      <FastImage
        source={require('@assets/images/toast/warning-toast.webp')}
        style={{
          aspectRatio: 1 / 1,
          height: dimensions[8],
        }}
      />
      <StyledText>{text1}</StyledText>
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
  undoToast: ({ props }) => {
    return (
      <View style={[styles.undoWrapper, props.extraStyles]}>
        <StyledText style={styles.infoText} variant="b2">
          {props.text}
        </StyledText>
        <Pressable style={styles.undoButton} onPress={props.onPressUndo}>
          <StyledText style={styles.undoText}>Undo</StyledText>
        </Pressable>
      </View>
    );
  },
  limitToast: ({ props }) => {
    return (
      <View style={[styles.limitWrapper, props.extraStyles]}>
        <StyledText style={styles.infoText} variant="b1-m">
          {props.text}
        </StyledText>
      </View>
    );
  },
  chatToast: ({ props }) => {
    const imageMap = {
      gif: require('@images/common/gif-icon.webp'),
      image: require('@images/common/image-icon.webp'),
      video: require('@images/common/video-icon.webp'),
    };
    const { profilePic, name, message, type, photoUrl, onPress } = props;
    return (
      <Pressable style={styles.chatWrapper} onPress={onPress}>
        <FastImage
          source={{
            uri: profilePic,
          }}
          style={{
            height: 40,
            width: 40,
            borderRadius: 20,
          }}
        />
        <View
          style={{
            gap: 4,
          }}
        >
          <StyledText
            variant="b2-m"
            style={{
              color: colors.vampireBlack,
            }}
          >
            {name}
          </StyledText>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <Show when={type}>
              <FastImage
                source={imageMap[type]}
                style={{
                  height: 12,
                  width: 12,
                }}
              />
            </Show>
            <StyledText
              variant="b2"
              style={{
                color: colors.vampireBlack,
              }}
            >
              {message}
            </StyledText>
          </View>
        </View>
        <View style={{ flex: 1 }} />
        {photoUrl ? (
          <FastImage
            source={{ uri: photoUrl }}
            style={{
              width: 32,
              height: 32,
              borderRadius: 4,
            }}
          />
        ) : null}
      </Pressable>
    );
  },
};

export default toastConfig;
