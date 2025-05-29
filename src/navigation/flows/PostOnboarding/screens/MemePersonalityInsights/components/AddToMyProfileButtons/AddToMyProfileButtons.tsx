import { InfoIcon, PlusIcon, Show, StyledText } from '@components';
import { LayoutAnimation, Pressable, View } from 'react-native';
import { colors, dimensions } from '@foundation';
import AnimatedLottieView from 'lottie-react-native';
import { Props } from './types';
import styles from './styles';
import { useState } from 'react';

const AddToMyProfileButtons = ({
  onTapAddToProfile,
  onTapInfo,
  showInfoIcon = false,
}: Props) => {
  const [isOnTapAdd, setIsOnTapAdd] = useState(false);

  const onTapAdd = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setIsOnTapAdd(!isOnTapAdd);
    setTimeout(() => {
      onTapAddToProfile();
    }, 1400);
  };

  return (
    <Show
      when={!isOnTapAdd}
      fallback={
        <View style={styles.buttonWrapper}>
          <AnimatedLottieView
            autoPlay
            loop
            cacheComposition={false}
            source={require('@lottie/common/success.json')}
            speed={1.6}
            style={styles.lottie}
          />
          <StyledText style={styles.buttonText} variant="b2">
            Added
          </StyledText>
        </View>
      }
    >
      <View style={styles.wrapper}>
        <Pressable
          style={[
            styles.buttonWrapper,
            !showInfoIcon && { justifyContent: 'center' },
          ]}
          onPress={onTapAdd}
        >
          <PlusIcon
            color={colors.primary.blueShadesBlue_6}
            size={dimensions[4]}
          />
          <StyledText style={styles.buttonText} variant="b2">
            Add to my profile
          </StyledText>
        </Pressable>
        <Show when={showInfoIcon}>
          <Pressable style={styles.infoWrap} onPress={onTapInfo}>
            <InfoIcon
              color={colors.primary.blueShadesBlue_6}
              size={dimensions[4.5]}
            />
          </Pressable>
        </Show>
      </View>
    </Show>
  );
};

export default AddToMyProfileButtons;
