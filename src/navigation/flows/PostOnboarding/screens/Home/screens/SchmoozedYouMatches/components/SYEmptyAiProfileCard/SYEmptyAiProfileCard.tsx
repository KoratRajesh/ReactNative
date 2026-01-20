import { BotIcon, PrimaryButton, StyledText } from '@components';
import { Text, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { useUserDetailsQuery } from '@hooks/userDetails';
import styles from './styles';
import Svg, { Defs, RadialGradient, Stop, Rect } from 'react-native-svg';

const SYEmptyAiProfileCard = ({
  onPressAiProfile,
}: {
  onPressAiProfile: () => void;
}) => {
  const { data: userDetails } = useUserDetailsQuery({
    select: (data) => data.userMedia[0].photoUrl,
  });
  return (
    <View style={styles.wrapper}>
      <Text style={styles.title}>Lazy to update bio & photo? 👇🏻</Text>
      <View style={styles.insideWrap}>
        <View style={styles.gradient}>
          <BackgroundGradient />
        </View>
        <View style={styles.frameImageWrap}>
          <FastImage
            resizeMode="cover"
            source={{ uri: userDetails }}
            style={styles.profileImage}
          />
          <FastImage
            resizeMode="contain"
            source={require('@images/aiphotopicker/photo-picker-frame.webp')}
            style={styles.frameImage}
          />
        </View>
        <StyledText style={styles.bottomInfo}>
          Schmooze Dating Coach will improve your bio & photo
        </StyledText>
        <PrimaryButton
          icon={<BotIcon />}
          label={'Try now '}
          size="lg"
          onPress={onPressAiProfile}
        />
      </View>
    </View>
  );
};

const BackgroundGradient = () => {
  return (
    <Svg
      height="100%"
      preserveAspectRatio="none"
      viewBox="0 0 100 100"
      width="100%"
    >
      <Defs>
        <RadialGradient
          cx="50%"
          cy="50%"
          fx="50%"
          fy="50%"
          id="bg"
          rx="75%"
          ry="75%"
        >
          <Stop offset="0%" stopColor="#E5F7AA" />
          <Stop offset="60%" stopColor="#D5E7E4" />
          <Stop offset="100%" stopColor="#AADDFF" />
        </RadialGradient>
      </Defs>
      <Rect
        fill="url(#bg)"
        height="100%"
        rx="6"
        ry="6"
        width="100%"
        x="0"
        y="0"
      />
    </Svg>
  );
};
export default SYEmptyAiProfileCard;
