import { AnalyticsManager, EventEnum } from '@managers';
import { BaseButton, ScreenFrame, StyledText } from '@components';
import { useAIBotFeatureQuery, useAICreateChatroomMutation } from '@hooks';

import { AIFeatureData } from '@hooks/ai-bot/useAIBotFeatureQuery';
import FastImage from 'react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Props } from './types';
import { QueryKeyGenerator } from '@utils';
import { StyleSheet } from 'react-native';
import { View } from 'react-native';
import { colors } from '@foundation';
import { useQueryClient } from '@providers';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const IntroScreen = ({ navigation }: Props) => {
  const { bottom } = useSafeAreaInsets();
  const { data } = useAIBotFeatureQuery({});
  const cient = useQueryClient();
  const { mutateAsync, isLoading } = useAICreateChatroomMutation({});
  const onPressWelcome = async () => {
    const type = data?.chatroomDetails.chatroomType;
    AnalyticsManager.logEvent({
      eventType: EventEnum.AIChat,
      eventName: 'Welcome In Button',
      properties: {
        type_of_chat: type,
      },
    });

    if (type === 'cupid') {
      if (data?.chatroomDetails.chatroomMeta.cupid?.chatroomId) {
        console.log('hello');
        navigation.replace('AIChatScreen', {
          chatroomId: data?.chatroomDetails.chatroomMeta.cupid?.chatroomId,
        });
      } else {
        await mutateAsync({});

        console.log(
          data?.chatroomDetails?.chatroomMeta.cupid?.chatroomId ?? '',
          'chatroomId'
        );
        const aiData = cient.getQueryData<AIFeatureData>(
          QueryKeyGenerator.AIBotData()
        );
        navigation.replace('AIChatScreen', {
          chatroomId:
            aiData?.chatroomDetails?.chatroomMeta.cupid?.chatroomId ?? '',
        });
      }
    } else {
      await mutateAsync({});
      navigation.replace('PersonaSelectionScreen');
    }
  };
  return (
    <ScreenFrame>
      <LinearGradient
        colors={['#032032', '#072F4B']}
        style={StyleSheet.absoluteFill}
      />

      <View
        style={{
          flex: 1,
          paddingBottom: bottom + 20,
          gap: 12,
          justifyContent: 'flex-end',
          alignItems: 'center',
        }}
      >
        <FastImage
          resizeMode="contain"
          source={
            data?.chatroomDetails.chatroomType === 'cupid'
              ? require('@images/ai-bot-screen/cupid-intro.png')
              : require('@images/ai-bot-screen/rant-roast-intro.png')
          }
          style={{
            width: '100%',
            aspectRatio:
              data?.chatroomDetails.chatroomType === 'cupid'
                ? 1503 / 1644
                : 1125 / 1371,
          }}
        />
        <FastImage
          source={require('@images/ai-bot-screen/ai-bot-icon-square.webp')}
          style={{
            width: 80,

            height: 80,
          }}
        />
        <View
          style={{
            gap: 4,
            alignContent: 'center',
            justifyContent: 'center',
            alignItems: 'center',
            marginBottom: 12,
          }}
        >
          <StyledText
            variant="h1-pro"
            style={{
              color: colors.common.white,
            }}
          >
            {data?.chatroomDetails.chatroomType === 'cupid'
              ? 'Cupid AI'
              : 'Schmooze AI'}
          </StyledText>
          <StyledText
            style={{
              color: colors.typography.tDisabled,
            }}
          >
            Your personal companion
          </StyledText>
        </View>
        <View
          style={{
            paddingHorizontal: 20,
            width: '100%',
          }}
        >
          <BaseButton
            isDisabled={isLoading}
            isLoading={isLoading}
            label="Welcome in"
            textColor={colors.primary.yaleBlue}
            variant={'offWhite'}
            onPress={onPressWelcome}
          />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default IntroScreen;
