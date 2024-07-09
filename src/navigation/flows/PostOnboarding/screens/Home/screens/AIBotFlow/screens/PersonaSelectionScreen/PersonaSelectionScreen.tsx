import { AnalyticsManager, EventEnum } from '@managers';
import {
  BackWithShaftIcon,
  ChatIcon,
  ScreenFrame,
  StyledText,
  TopNavIconButton,
} from '@components';
import { Pressable, View } from 'react-native';
import { colors, dimensions } from '@foundation';
import { useAIBotFeatureQuery, useAICreateChatroomMutation } from '@hooks';

import { AIBotFlowStackParamList } from '../../types';
import { CompositeScreenProps } from '@react-navigation/native';
import FastImage from 'react-native-fast-image';
import { HomeScreenTabParamList } from '../../../../types';
import { LinearGradient } from 'expo-linear-gradient';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export type Props = CompositeScreenProps<
  NativeStackScreenProps<AIBotFlowStackParamList, 'PersonaSelectionScreen'>,
  NativeStackScreenProps<HomeScreenTabParamList>
>;

const PersonaSelectionScreen = ({ navigation }) => {
  const { top } = useSafeAreaInsets();
  const { data } = useAIBotFeatureQuery({});
  const { mutateAsync } = useAICreateChatroomMutation({});
  const navigateBack = () => {
    navigation.navigate('Home', { screen: 'MemeSwipe' });
  };

  const onPressOption = async (option: string) => {
    AnalyticsManager.logEvent({
      eventName: 'Select Persona',
      eventType: EventEnum.AIChatScreen,
      properties: { persona: option },
    });
    if (data?.chatroomDetails.chatroomMeta[option]) {
      navigation.navigate('AIChatScreen', {
        chatroomId: data.chatroomDetails.chatroomMeta[option].chatroomId,
      });
    } else {
      await mutateAsync({});
      navigation.navigate('AIChatScreen', {
        chatroomId: data?.chatroomDetails.chatroomMeta[option].chatroomId,
      });
    }
  };
  return (
    <ScreenFrame>
      <FastImage
        resizeMode="cover"
        source={require('@images/ai-bot-screen/ai-chat-bg.webp')}
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 0,
          bottom: 0,
        }}
      />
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
            overflow: 'visible',
          }}
        >
          <View
            style={{
              position: 'absolute',
              bottom: -14,
              alignSelf: 'center',
              backgroundColor: colors.semantics.cosmicYellowYellow_1,
              padding: 4,
              borderRadius: 16,
            }}
          >
            <StyledText variant="c1-m">BETA</StyledText>
          </View>
        </FastImage>
        <StyledText
          variant="h3"
          style={{
            color: colors.typography.vampireBlack,
            marginTop: 12,
            textAlign: 'center',
          }}
        >
          Set the personality of Schmooze AI
        </StyledText>

        <Pressable
          style={{
            borderRadius: 12,
            backgroundColor: colors.common.white,
            paddingHorizontal: 12,
            overflow: 'hidden',
            gap: 12,
            alignItems: 'center',
            flexDirection: 'row',
            borderWidth: 1.2,
            paddingVertical: 12,
            borderColor: colors.divider.dividerWhiteDiv,
          }}
          onPress={() => onPressOption('roast')}
        >
          <FastImage
            source={{
              uri: data?.chatroomDetails.chatroomMeta['roast']?.image,
            }}
            style={{
              height: 52,
              aspectRatio: 1,
            }}
          />
          <View
            style={{
              flex: 1,
              gap: 4,
              justifyContent: 'center',
            }}
          >
            <StyledText
              variant="h4"
              style={{
                color: colors.typography.vampireBlack,
              }}
            >
              Roast AI
            </StyledText>
            <StyledText
              variant="c1-m"
              style={{
                color: colors.typography.onyx,
              }}
            >
              The AI behaves like a standup comedian designed to roast you
            </StyledText>
          </View>
          <ChatIcon />
        </Pressable>
        <Pressable
          style={{
            borderRadius: 12,
            backgroundColor: colors.common.white,
            paddingHorizontal: 12,
            overflow: 'hidden',
            gap: 12,
            alignItems: 'center',
            flexDirection: 'row',
            paddingVertical: 12,
            borderWidth: 1.2,
            borderColor: colors.divider.dividerWhiteDiv,
          }}
          onPress={() => onPressOption('rant')}
        >
          <FastImage
            source={{ uri: data?.chatroomDetails.chatroomMeta['rant']?.image }}
            style={{
              height: 52,
              aspectRatio: 1,
            }}
          />
          <View
            style={{
              flex: 1,
              justifyContent: 'center',
              gap: 4,
            }}
          >
            <StyledText
              variant="h4"
              style={{
                color: colors.typography.vampireBlack,
              }}
            >
              Rant AI
            </StyledText>
            <StyledText
              variant="c1-m"
              style={{
                color: colors.typography.onyx,
              }}
            >
              Rant your heart-out, get support and advice with our empathetic
              therapist
            </StyledText>
          </View>
          <ChatIcon />
        </Pressable>
      </View>
      <LinearGradient
        colors={['#C1DFF2', '#D6EFE9', '#F8FFF2']}
        end={{ x: 0, y: 1 }}
        start={{ x: 0, y: 0 }}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          paddingTop: Math.max(40, top),
          paddingLeft: 20,
          paddingBottom: 20,
        }}
      >
        <TopNavIconButton
          icon={<BackWithShaftIcon size={dimensions[4]} />}
          size="md"
          onPress={navigateBack}
        />
      </LinearGradient>
    </ScreenFrame>
  );
};

export default PersonaSelectionScreen;
