import {
  BackWithShaftIcon,
  PreferenceIcon,
  ScreenFrame,
  StyledText,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';
import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AIBotFlowStackParamList } from '../../types';
import { HomeScreenTabParamList } from '../../../../types';
export type Props = CompositeScreenProps<
  NativeStackScreenProps<AIBotFlowStackParamList, 'PersonaSelectionScreen'>,
  NativeStackScreenProps<HomeScreenTabParamList>
>;

const PersonaSelectionScreen = ({ navigation }) => {
  const { top } = useSafeAreaInsets();
  const navigateBack = () => {
    navigation.navigate('Home', { screen: 'MemeSwipe' });
  };
  return (
    <ScreenFrame>
      <View
        style={{
          alignContent: 'center',
          alignItems: 'center',
          justifyContent: 'center',
          flex: 1,
          paddingHorizontal: 20,
          gap: 12,
        }}
      >
        <FastImage
          source={require('@images/ai-bot-screen/ai-bot-icon.webp')}
          style={{
            height: 80,
            width: 80,
          }}
        />
        <StyledText
          variant="h3"
          style={{
            color: colors.typography.vampireBlack,
          }}
        >
          Select your Cupid persona
        </StyledText>
        <StyledText
          variant="b2-m"
          style={{
            color: colors.typography.onyx,
          }}
        >
          You can chat with the below bots
        </StyledText>
        <View
          style={{
            borderRadius: 12,
            backgroundColor: colors.common.white,
            paddingRight: 20,
            overflow: 'hidden',
            gap: 12,
            alignItems: 'center',
            flexDirection: 'row',
          }}
        >
          <FastImage
            source={require('@images/ai-bot-screen/roast-image.webp')}
            style={{
              height: 100,
              aspectRatio: 112 / 100,
            }}
          />
          <View
            style={{
              flex: 1,

              justifyContent: 'center',
            }}
          >
            <StyledText
              variant="h4"
              style={{
                color: colors.typography.vampireBlack,
              }}
            >
              Roaster
            </StyledText>
            <StyledText
              variant="c1-m"
              style={{
                color: colors.typography.onyx,
              }}
            >
              The standup comedian who delivers sharp, witty roast with every
              reply
            </StyledText>
          </View>
          <TopNavIconButton
            size="md"
            icon={
              <PreferenceIcon
                color={colors.primary.yaleBlue}
                size={dimensions[3.5]}
              />
            }
            // onPress={navigateToSettingsScreen}
          />
        </View>
        <View
          style={{
            borderRadius: 12,
            backgroundColor: colors.common.white,
            paddingRight: 20,
            overflow: 'hidden',
            gap: 12,
            alignItems: 'center',
            flexDirection: 'row',
          }}
        >
          <FastImage
            source={require('@images/ai-bot-screen/roast-image.webp')}
            style={{
              height: 100,
              aspectRatio: 112 / 100,
            }}
          />
          <View
            style={{
              flex: 1,
              justifyContent: 'center',
            }}
          >
            <StyledText
              variant="h4"
              style={{
                color: colors.typography.vampireBlack,
              }}
            >
              Therapist
            </StyledText>
            <StyledText
              variant="c1-m"
              style={{
                color: colors.typography.onyx,
              }}
            >
              Get support and advice with our empathetic therapist
            </StyledText>
          </View>
          <TopNavIconButton
            size="md"
            icon={
              <PreferenceIcon
                color={colors.primary.yaleBlue}
                size={dimensions[3.5]}
              />
            }
            // onPress={navigateToSettingsScreen}
          />
        </View>
      </View>
      <View
        style={{
          position: 'absolute',
          top: Math.max(top, 40),
          left: 20,
        }}
      >
        <TopNavIconButton
          icon={<BackWithShaftIcon size={dimensions[4]} />}
          size="md"
          onPress={navigateBack}
        />
      </View>
    </ScreenFrame>
  );
};

export default PersonaSelectionScreen;
