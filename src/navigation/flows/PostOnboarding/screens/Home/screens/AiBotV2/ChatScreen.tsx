import {
  BackWithShaftIcon,
  InfoIcon,
  StyledText,
  TopNavIconButton,
} from '@components';
import {
  LeftAngleTriangle2,
  RightAngleTriangle,
} from '@components/shapes/Triangle/Triangle';
import FastImage from '@d11/react-native-fast-image';
import { borderRadii, colors, dimensions } from '@foundation';
import { useUserDetailsQuery } from '@hooks';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React from 'react';
import {
  Dimensions,
  GestureResponderEvent,
  ImageBackground,
  Pressable,
  ScrollView,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  PERSONA_SCREEN_DATA_FEMALE,
  PERSONA_SCREEN_DATA_MALE,
} from './constants';
import { AIBotV2StackParamList, SingleAiMessage } from './types';
const WINDOW_WIDTH = Dimensions.get('window').width;
const WINDOW_HEIGHT = Dimensions.get('window').height;
const ChatScreen = () => {
  const route = useRoute<RouteProp<AIBotV2StackParamList, 'ChatScreen'>>();
  const navigation =
    useNavigation<NativeStackNavigationProp<AIBotV2StackParamList>>();
  const { selectedAgentIndex } = route.params;
  const userName = 'Ashwin';
  const { top } = useSafeAreaInsets();
  const { data: userData } = useUserDetailsQuery();
  const gender = userData?.gender;
  const personaScreenData =
    gender === 'Male' ? PERSONA_SCREEN_DATA_MALE : PERSONA_SCREEN_DATA_FEMALE;
  const selectedAgent = personaScreenData[selectedAgentIndex];
  return (
    <View style={{ flex: 1 }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingTop: top,
          backgroundColor: colors.background.arcticBlue,
          padding: dimensions[4],
        }}
      >
        <TopNavIconButton
          icon={<BackWithShaftIcon size={dimensions[5]} />}
          size="md"
          hitSlop={{
            top: dimensions[2],
            bottom: dimensions[2],
            left: dimensions[2],
            right: dimensions[2],
          }}
          onPress={() => navigation.goBack()}
        />
        <FastImage
          source={{ uri: selectedAgent.agentImage }}
          style={{
            width: dimensions[11],
            height: dimensions[11],
            borderRadius: borderRadii.full,
            marginHorizontal: dimensions[4],
          }}
        />
        <View style={{ flex: 1 }}>
          <StyledText variant="h3">{selectedAgent.agentName}</StyledText>
          <StyledText>{selectedAgent.agentDescription}</StyledText>
        </View>
      </View>
      <ImageBackground
        source={require('@images/ai-bot-screen/ai-bot-chatroom-bg.webp')}
        style={{ width: WINDOW_WIDTH, flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{
            paddingTop: WINDOW_HEIGHT / 4,
            paddingBottom: dimensions[20],
          }}
        >
          <View
            style={{
              alignItems: 'center',
              justifyContent: 'center',
              padding: dimensions[4],
              margin: dimensions[4],
            }}
          >
            <FastImage
              source={{ uri: selectedAgent.agentImage }}
              style={{
                width: dimensions[20],
                height: dimensions[20],
                borderRadius: borderRadii.full,
              }}
            />
            <View style={{ marginTop: dimensions[4] }}>
              <StyledText
                style={{ color: colors.primary.yaleBlue, textAlign: 'center' }}
                variant="h2"
              >
                Hi, {userName}
              </StyledText>
              <StyledText style={{ textAlign: 'center' }} variant="b2">
                {selectedAgent.detailedDescription}
              </StyledText>
            </View>
            <View
              style={{
                paddingHorizontal: dimensions[4],
                paddingVertical: dimensions[1],
                flexDirection: 'row',
                alignItems: 'center',
                backgroundColor: colors.background.white,
                marginTop: dimensions[3],
              }}
            >
              <InfoIcon color={colors.typography.onyx} size={16} />
              <StyledText
                variant="c1-m"
                style={{
                  marginLeft: dimensions[2],
                  color: colors.typography.onyx,
                }}
              >
                This AI can make mistakes. Check important info
              </StyledText>
            </View>
          </View>
          {Array(10)
            .fill(0)
            .map((_, index) => {
              const isBotMessage = index % 2 === 0; //TOOD amir change this
              const message = {
                text: `sdhjsdj dsjksdjksdds dsjksdjds ${index}`,
              };

              const handleLongPress = (
                event: GestureResponderEvent,
                layout: {
                  width: number;
                  height: number;
                  pageX: number;
                  pageY: number;
                }
              ) => {
                navigation.navigate('SelectedMessage', {
                  message,
                  coordinates: { pageX: layout.pageX, pageY: layout.pageY },
                  isSentBySelf: !isBotMessage,
                  height: layout.height,
                  width: layout.width,
                });
              };

              if (isBotMessage) {
                return (
                  <RenderBotMessage
                    key={`bot-${message.text}-${index.toString()}`}
                    message={message}
                    onLongPress={handleLongPress}
                  />
                );
              }
              return (
                <View
                  key={`user-${message.text}-${index.toString()}`}
                  style={{ flexDirection: 'row-reverse' }}
                >
                  <RenderUSerMessage
                    message={message}
                    onLongPress={handleLongPress}
                  />
                </View>
              );
            })}
        </ScrollView>
      </ImageBackground>
    </View>
  );
};

export default ChatScreen;
const RenderBotMessage = React.memo(
  ({
    message,
    onLongPress,
  }: {
    message: SingleAiMessage;
    onLongPress: (
      event: GestureResponderEvent,
      layout: { width: number; height: number; pageX: number; pageY: number }
    ) => void;
  }) => {
    const viewRef = React.useRef<View>(null);

    const handleLongPress = (event: GestureResponderEvent) => {
      viewRef.current?.measure((_x, _y, width, height, pageX, pageY) => {
        onLongPress(event, { width, height, pageX, pageY });
      });
    };

    return (
      <View style={{ flexDirection: 'row', marginLeft: dimensions[2] }}>
        <View
          style={{
            left: 2.2,
            position: 'absolute',
            top: 11.8 / 2,
            zIndex: 1,
          }}
        >
          <LeftAngleTriangle2 size={dimensions[3.5]} />
        </View>
        <Pressable
          ref={viewRef}
          style={{
            alignSelf: 'flex-start',
            borderColor: colors.background.greyish,
            borderRadius: borderRadii.md,
            borderTopLeftRadius: 0,
            borderWidth: 1,
            margin: dimensions[3],
            marginVertical: dimensions[1.5],
            maxWidth: WINDOW_WIDTH * 0.8,
            padding: dimensions[3],
            backgroundColor: colors.background.greyish,
          }}
          onLongPress={handleLongPress}
        >
          <StyledText variant="b2-m"> {message.text}</StyledText>
        </Pressable>
      </View>
    );
  }
);

export const RenderUSerMessage = React.memo(
  ({
    message,
    onLongPress,
  }: {
    message: SingleAiMessage;
    onLongPress: (
      event: GestureResponderEvent,
      layout: { width: number; height: number; pageX: number; pageY: number }
    ) => void;
  }) => {
    const viewRef = React.useRef<View>(null);

    const handleLongPress = (event: GestureResponderEvent) => {
      viewRef.current?.measure((_x, _y, width, height, pageX, pageY) => {
        onLongPress(event, { width, height, pageX, pageY });
      });
    };

    return (
      <View style={{ flexDirection: 'row', marginRight: dimensions[2] }}>
        <View
          style={{
            position: 'absolute',
            right: 2,
            top: 11.8 / 2,
            zIndex: 1,
          }}
        >
          <RightAngleTriangle
            color={colors.background.white}
            size={dimensions[3]}
          />
        </View>
        <Pressable
          ref={viewRef}
          style={{
            alignSelf: 'flex-start',
            borderColor: colors.background.greyish,
            borderRadius: borderRadii.md,
            borderTopRightRadius: 0,
            borderWidth: 1,
            margin: dimensions[3],
            marginVertical: dimensions[1.5],
            maxWidth: WINDOW_WIDTH * 0.8,
            padding: dimensions[3],
            backgroundColor: colors.background.white,
          }}
          onLongPress={handleLongPress}
        >
          <StyledText variant="b2-m"> {message.text}</StyledText>
        </Pressable>
      </View>
    );
  }
);
