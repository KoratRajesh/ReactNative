import { View, Animated } from 'react-native';
import styles from './styles';
import FastImage from '@d11/react-native-fast-image';
import { BaseButton, StyledText } from '@components';
import { useEffect, useMemo, useRef } from 'react';
import { useAppAssets, useUserDetailsQuery } from '@hooks';
import { Props } from './types';
import AnimatedLottieView from 'lottie-react-native';

const PhotoApprovalModal = ({ onSubmit }: Props) => {
  const lottieRef = useRef<AnimatedLottieView>(null);
  const { data: userData } = useUserDetailsQuery({});
  const scale = useRef(new Animated.Value(0));
  const { data: placeholder } = useAppAssets({
    select: (data) => data.other['user-placeholder'],
  });

  const onAnimationFinish = () => {
    Animated.timing(scale.current, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  };

  const photoDetails = useMemo(() => {
    if (!userData) {
      return {
        hasPhoto: false,
        uri: '',
      };
    }
    return {
      hasPhoto: userData.userMedia.length > 0,
      uri:
        userData.userMedia.length > 0
          ? userData.userMedia[0].photoUrl
          : placeholder,
    };
  }, [placeholder, userData]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      lottieRef.current?.play();
    }, 500);
    return () => clearTimeout(timeout);
  }, []);

  return (
    <View style={styles.wrapper}>
      <View style={styles.bgWrapper} />
      <View style={styles.innerWrapper}>
        <AnimatedLottieView
          ref={lottieRef}
          autoPlay={false}
          cacheComposition={false}
          loop={false}
          source={require('@lottie/common/success.json')}
          speed={1.5}
          style={styles.lottie}
          onAnimationFinish={onAnimationFinish}
        />
        <Animated.View
          style={[
            styles.profilePicWrapper,
            { transform: [{ scale: scale.current }] },
          ]}
        >
          <FastImage
            source={{ uri: photoDetails.uri }}
            style={styles.profilePic}
          />
        </Animated.View>
        <StyledText style={styles.text}>
          Your profile photo is approved. You can continue the onboarding now
        </StyledText>
        <BaseButton label="Continue Onboarding" onPress={onSubmit} />
      </View>
    </View>
  );
};

export default PhotoApprovalModal;
