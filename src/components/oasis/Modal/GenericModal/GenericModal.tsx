import StyledText from '@components/oasis/StyledText';
import { Dimensions, Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import styles from './styles';
import { BaseButton } from '@components/oasis/Button';
import { ArrowIcon } from '@components/oasis/Icon';
import { colors, dimensions } from '@foundation';
import { Props } from './types';
import { Show } from '@components';
import { convertBase100ToHex } from '@utils';

const GenericModal = ({
  mainHeading,
  imageSource,
  heading2,
  description,
  buttonText,
  onPressButton,
  secondaryCTA,
  onPressSecondaryCTA,
  onClose,
  isAlignedToBottom = false,
}: Props) => {
  return (
    <Pressable
      style={{
        height: '100%',
        width: '100%',
        backgroundColor:
          colors._newColors.common.black + convertBase100ToHex(80),
        alignContent: 'center',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
      }}
      onPress={onClose}
    >
      <View
        style={[
          styles.wrapper,
          isAlignedToBottom ? { bottom: 30, position: 'absolute' } : {},
        ]}
      >
        <StyledText variant="h3">{mainHeading}</StyledText>
        <Show when={!!imageSource}>
          <FastImage
            source={{ uri: imageSource }}
            style={{
              height: 160,
              width: 160,
              borderRadius: 80,
            }}
          />
        </Show>
        <Show when={!!heading2}>
          <StyledText variant="h3">{heading2}</StyledText>
        </Show>
        <Show when={!!description}>
          <StyledText
            variant="b1-m"
            style={{
              textAlign: 'center',
            }}
          >
            {description}
          </StyledText>
        </Show>
        <FastImage
          source={require('@images/profile-verification-screen/warning.webp')}
          style={{
            height: 40,
            width: 40,
            position: 'absolute',
            top: 180,
            left: Dimensions.get('screen').width / 2,
          }}
        />
        <Show when={!!buttonText}>
          <View
            style={{
              width: '100%',
            }}
          >
            <BaseButton label={buttonText!} size="lg" onPress={onPressButton} />
          </View>
        </Show>

        <Show when={!!secondaryCTA}>
          <Pressable onPress={onPressSecondaryCTA}>
            <StyledText
              style={{
                color: colors._newColors.primary.yaleBlue,
              }}
            >
              {secondaryCTA}
            </StyledText>
            <ArrowIcon
              color={colors._newColors.primary.yaleBlue}
              size={dimensions[4]}
            />
          </Pressable>
        </Show>
      </View>
    </Pressable>
  );
};

export default GenericModal;
