import { Show } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { colors, dimensions } from '@foundation';
import { useAuth } from '@hooks';
import { LOTTIE_URI } from '@navigation/flows/PostOnboarding/screens/ChatMessages/screens/NonCSChatMessagesList/components/Genie/constants';
import AnimatedLottieView from 'lottie-react-native';
import { Dimensions, Pressable, TouchableOpacity, View } from 'react-native';
import { ToastConfig } from 'react-native-toast-message';
import { TextButton } from '../Button';
import {
  ForwardIcon,
  LikeIcon,
  RestoreIcon,
  SearchToastIcon,
  UnlikeIcon,
} from '../Icon';
import StyledText from '../StyledText';
import styles from './toastStyles';

const toastConfig: ToastConfig = {
  tomatoToast: ({ text1, props }) => (
    <View
      style={{
        height: 60,
        width: '100%',
        backgroundColor: colors.common.white,
      }}
    >
      <StyledText>{text1}</StyledText>
      <StyledText>{props.uuid}</StyledText>
    </View>
  ),
  customToast: ({ text1, props }) => (
    <View style={styles.wrapper}>
      <View style={styles.imageWrapper}>
        <FastImage
          resizeMode="contain"
          source={props.imageSource}
          style={{ flex: 1 }}
        />
      </View>
      <StyledText style={[styles.label, { flex: 1 }]} variant="b1-m">
        {text1}
      </StyledText>
    </View>
  ),
  retryToast: ({ text1, props }) => (
    <View style={styles.successWrapper}>
      <View style={styles.imageWrapper}>
        <FastImage
          resizeMode="contain"
          source={props.imageSource}
          style={{ flex: 1 }}
        />
      </View>
      <View style={{ flex: 1 }}>
        <StyledText style={styles.label} variant="b1-m">
          {text1}
        </StyledText>
      </View>
      <Show when={props.showRetry}>
        <Pressable
          style={{ gap: 2, alignItems: 'center' }}
          onPress={props.onPress}
        >
          <RestoreIcon color={colors.primary.yaleBlue} />
          <StyledText style={{ color: colors.primary.yaleBlue }} variant="c1-m">
            Retry
          </StyledText>
        </Pressable>
      </Show>
    </View>
  ),
  successToast: ({ text1, text2 }) => (
    <View style={styles.successWrapper}>
      <View style={styles.imageWrapper}>
        <FastImage
          resizeMode="contain"
          source={require('@assets/images/toast/success-toast.webp')}
          style={{ flex: 1 }}
        />
      </View>
      <View style={{ flex: 1 }}>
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
        backgroundColor: colors.monoVariants.chillGrey_1,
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
      <StyledText
        style={{
          flex: 1,
        }}
      >
        {text1}
      </StyledText>
    </View>
  ),
  schmoozedYouToast: ({ props }) => {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const auth = useAuth();
    if (!auth.token) return null;
    return (
      <Pressable
        style={styles.schmoozedYouWrapper}
        onPress={() => props.onPressView()}
      >
        <FastImage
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
            paddingVertical: 12,

            justifyContent: 'center',
          }}
        >
          <StyledText variant="b2-m">{props.name} schmoozed you</StyledText>
          <TextButton
            label="View now"
            size="md"
            icon={
              <ForwardIcon
                color={colors.primary.yaleBlue}
                size={dimensions[2.5]}
                strokeWidth={2}
              />
            }
            onPress={() => {
              props.onPressView();
            }}
          />
        </View>

        <FastImage
          resizeMode="contain"
          source={require('@images/toast/schmoozed-stars.webp')}
          style={{
            height: '100%',
            width: 32,
            marginRight: dimensions[2],
            marginLeft: 'auto',
          }}
        />
      </Pressable>
    );
  },
  infoToast: ({ props }) => {
    return (
      <View
        style={[
          styles.infoWrapper,
          {
            backgroundColor: props.bgColor ?? colors.primary.yaleBlue,
          },
        ]}
      >
        <StyledText
          style={[
            styles.infoText,
            props?.text1Style,
            { color: props.text1Color ?? colors.common.white },
          ]}
        >
          {props.text1}
        </StyledText>
      </View>
    );
  },
  iconButtonToast: ({ props }) => {
    return (
      <View style={[styles.wrapper, { justifyContent: 'space-between' }]}>
        <View style={styles.imageWrapper}>
          <FastImage
            resizeMode="contain"
            source={props.imageSource}
            style={{ flex: 1 }}
          />
        </View>
        <StyledText style={styles.label} variant="b1-m">
          {props.text}
        </StyledText>
        <FastImage
          resizeMode="contain"
          source={props.imageSource}
          style={{ flex: 1 }}
        />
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

  infoIconToast: ({ props }) => {
    return (
      <View style={styles.infoIconWrapper}>
        <FastImage
          resizeMode="contain"
          source={require('@assets/images/toast/info-toast.webp')}
          style={styles.infoIcon}
        />
        <StyledText style={styles.infoIconText} variant="b1-m">
          {props.text}
        </StyledText>
      </View>
    );
  },

  infoTextToast: ({ props }) => {
    return (
      <View style={styles.infoTextWrapper}>
        <StyledText style={styles.infoIconText} variant="b1-m">
          {props.text}
        </StyledText>
      </View>
    );
  },

  pokeToast: ({ text1, props }) => (
    <View style={styles.wrapper}>
      <View style={styles.imageWrapper}>
        <FastImage
          resizeMode="contain"
          source={props.imageSource}
          style={{ flex: 1 }}
        />
      </View>
      <StyledText style={[styles.label, { flex: 1 }]} variant="b2-m">
        {text1}
      </StyledText>
    </View>
  ),
  feedbackToast: ({ text1, text2, props }) => (
    <View style={styles.wrapper}>
      <AnimatedLottieView
        autoPlay
        cacheComposition
        loop
        source={{ uri: LOTTIE_URI }}
        style={{
          alignSelf: 'center',
          height: 32,
          width: 32,
        }}
      />
      <View
        style={{
          flex: 1,
          alignItems: 'flex-start',
        }}
      >
        <StyledText style={styles.label} variant="b1-m">
          {text1}
        </StyledText>
        <StyledText
          style={{ color: colors.typography.onyx, textAlign: 'left' }}
          variant="b2-m"
        >
          {text2}
        </StyledText>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <TouchableOpacity
          hitSlop={dimensions[1]}
          onPress={props.onDislikePress}
        >
          <UnlikeIcon
            isSelected={false}
            size={dimensions[5]}
            strokeColor={colors.primary.yaleBlue}
          />
        </TouchableOpacity>
        <TouchableOpacity
          hitSlop={dimensions[1]}
          style={{ marginLeft: dimensions[4] }}
          onPress={props.onLikePress}
        >
          <LikeIcon
            isSelected={false}
            size={dimensions[5]}
            strokeColor={colors.primary.yaleBlue}
          />
        </TouchableOpacity>
      </View>
    </View>
  ),
  unReactedRevealToast: ({ props }) => (
    <Pressable style={styles.wrapper} onPress={props?.onPress}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <SearchToastIcon />
        <View style={{ width: dimensions[2] }} />
        <StyledText style={[styles.label, { flexShrink: 1 }]} variant="b1-m">
          {'All unreacted reveal will be saved in People finder page'}
        </StyledText>
      </View>
    </Pressable>
  ),
};

export default toastConfig;
