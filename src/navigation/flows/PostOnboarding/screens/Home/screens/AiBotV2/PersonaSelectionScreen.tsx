import { Persona } from '@api/v1/ai-bot/types';
import {
  ActiveTagIcon,
  ChatIcon,
  OutlinedText,
  PrimaryButton,
  StyledText,
} from '@components';
import FastImage from '@d11/react-native-fast-image';
import { borderRadii, colors, dimensions } from '@foundation';
import { useUserDetailsQuery } from '@hooks';
import useAIBotV2Personas from '@hooks/ai-bot/useAIBotV2Personas';
import firestore from '@react-native-firebase/firestore';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { StorageKeys, primitiveStorage } from '@storage';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { LinearGradient, LinearGradientProps } from 'expo-linear-gradient';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Image,
  LayoutAnimation,
  Platform,
  Pressable,
  TouchableOpacity,
  UIManager,
  View,
} from 'react-native';
import Carousel, { ICarouselInstance } from 'react-native-reanimated-carousel';
import { Path, Svg } from 'react-native-svg';
import { LoaderModal } from '../../components';
import { AIBotV2StackParamList } from './types';
if (Platform.OS === 'android') {
  if (UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  }
}
const window = Dimensions.get('window');
const HEADER_LINEAR_GRADIENT_PROPS = {
  colors: ['#032235', '#093B5D'],
  start: { x: 0.5, y: 0 },
  end: { x: 0.5, y: 1 },
  style: { gap: 18 },
} as LinearGradientProps;
const PersonaSelectionScreen = () => {
  const { data: userData } = useUserDetailsQuery();
  const { data: personaScreenData = [], isLoading: isLoadingPersonas } =
    useAIBotV2Personas({});
  const navigation =
    useNavigation<NativeStackNavigationProp<AIBotV2StackParamList>>();
  const [selectedAgentIndex, setSelectedAgentIndex] = useState<number>(0);
  const [displayTextIndex, setDisplayTextIndex] = useState<number>(0);
  const carouselRef = useRef<ICarouselInstance>(null);
  const [lastMessageDetails, setLastMessageDetails] = useState({});
  const translateXAnim = useRef(new Animated.Value(0)).current;
  const textOpacityAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const selectedPersonaId =
      personaScreenData?.[selectedAgentIndex]?.personaId;
    if (selectedPersonaId) {
      const chatroomId = primitiveStorage.getString(
        StorageKeys.AI_BOT_CHAT_ROOMS_KEY + selectedPersonaId.toString()
      );
      if (chatroomId && !lastMessageDetails[selectedPersonaId]) {
        const unsubscribe = firestore()
          .collection('ai-companion_chatrooms')
          .doc(chatroomId)
          .onSnapshot((snapshot) => {
            if (snapshot.exists()) {
              const data = snapshot.data();
              if (data?.last_message_details) {
                setLastMessageDetails((prev) => ({
                  ...prev,
                  [selectedPersonaId]: data.last_message_details,
                }));
              }
            }
          });

        return () => {
          unsubscribe();
        };
      }
    }
  }, [lastMessageDetails, personaScreenData, selectedAgentIndex]);
  console.log('>>lastMessage', lastMessageDetails);
  useEffect(() => {
    LayoutAnimation.configureNext(
      LayoutAnimation.create(
        200,
        LayoutAnimation.Types.easeInEaseOut,
        LayoutAnimation.Properties.scaleXY
      )
    );
  }, [displayTextIndex]);
  useEffect(() => {
    setTimeout(() => {
      carouselRef.current?.scrollTo({ index: 2, animated: true });
    }, 1000);
  }, []);
  useEffect(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, [selectedAgentIndex]);

  const handleProgressChange = useCallback(
    (_offsetProgress: number, absoluteProgress: number) => {
      // Calculate translateX based on carousel progress for images
      const translateValue = -absoluteProgress * (44 + dimensions[6]); // item width + gap
      translateXAnim.setValue(translateValue);

      // Calculate text opacity and which text to show based on scroll progress
      const currentIndex = Math.floor(absoluteProgress);
      const fractionalProgress = absoluteProgress - currentIndex;

      if (fractionalProgress < 0.5) {
        // First half of transition: show current text, fade out
        setDisplayTextIndex(currentIndex);
        const opacity = 1 - fractionalProgress * 2; // Goes from 1 to 0
        textOpacityAnim.setValue(opacity);
      } else {
        // Second half of transition: show next text, fade in
        const nextIndex = Math.min(
          currentIndex + 1,
          personaScreenData.length - 1
        );
        setDisplayTextIndex(nextIndex);
        const opacity = (fractionalProgress - 0.5) * 2; // Goes from 0 to 1
        textOpacityAnim.setValue(opacity);
      }
    },
    [translateXAnim, textOpacityAnim, personaScreenData.length]
  );
  const renderItem = ({ item, index }: { item: Persona; index: number }) => {
    return (
      <Pressable
        key={index.toString()}
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          marginHorizontal: dimensions[7],
        }}
        onPress={handleChatting}
      >
        <View
          style={{
            width: '100%',
          }}
        >
          <View
            style={{
              borderRadius: borderRadii.lg,
              borderWidth: 1.2,
              borderColor: colors.divider.dividerBlueDiv,
              overflow: 'hidden',
            }}
          >
            <FastImage
              source={{ uri: item.personaImage }}
              style={{ height: 360, width: '100%' }}
            />
            <LinearGradient
              end={{ x: 0.5, y: 1 }}
              locations={[0, 0.8548, 0.9169, 0.9564, 1]}
              start={{ x: 0.5, y: 0 }}
              colors={[
                'rgba(0,0,0,0)',
                'rgba(0,0,0,0)',
                'rgba(0,0,0,0.42)',
                'rgba(0,0,0,0.595)',
                'rgba(0,0,0,0.7)',
              ]}
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: 0,
                bottom: 0,
                opacity: 0.6,
              }}
            />
          </View>
        </View>
        {/* todo amir if tag is not there don't show the gradient */}
        {!!lastMessageDetails?.[item.personaId] && (
          <View
            style={{
              paddingHorizontal: dimensions[4],
              paddingVertical: dimensions[2],
              borderRadius: borderRadii.lg,
              position: 'absolute',
              bottom: dimensions[2],
              left: dimensions[4],
              right: dimensions[4],
              flexDirection: 'row',
              alignSelf: 'center',
              justifyContent: 'center',
              backgroundColor:
                Platform.OS === 'ios'
                  ? colors.common.whiteLight
                  : colors.common.whiteLightAndroid,
              overflow: 'hidden',
            }}
          >
            {Platform.OS === 'ios' && (
              <BlurView
                blurReductionFactor={10}
                experimentalBlurMethod="dimezisBlurView"
                intensity={10}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  zIndex: -1,
                }}
              />
            )}
            {lastMessageDetails?.[item.personaId]?.sender ===
              userData?.userId && (
              <>
                <ChatIcon color={colors.common.white} />
                <StyledText
                  style={{ color: colors.common.white }}
                  variant="b2-m"
                >
                  {' '}
                  Recently talked
                </StyledText>
              </>
            )}
            {lastMessageDetails?.[item.personaId]?.sender !==
              userData?.userId && (
              <View
                style={{
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexDirection: 'row',
                  flex: 1,
                }}
              >
                <View style={{ flexDirection: 'row', flex: 1 }}>
                  <FastImage
                    source={require('@images/chat-screen/chat-icon-blue.webp')}
                    style={{ aspectRatio: 1, height: 20 }}
                  />
                  <StyledText
                    numberOfLines={1}
                    style={{ color: colors.common.white, flexShrink: 1 }}
                    variant="b2-m"
                  >
                    {' '}
                    {lastMessageDetails?.[item.personaId]?.content?.text}
                  </StyledText>
                </View>
                <View
                  style={{
                    marginLeft: dimensions[2],
                    backgroundColor: colors.greenShades.gShadesGreen_10,
                    paddingHorizontal: dimensions[1.5],
                    paddingTop: dimensions[0.5],
                    borderRadius: borderRadii.sm,
                  }}
                >
                  <StyledText
                    variant="c1-m"
                    style={{
                      color: colors.primary.yaleBlue,
                      textAlign: 'center',
                    }}
                  >
                    Reply
                  </StyledText>
                </View>
              </View>
            )}
          </View>
        )}
      </Pressable>
    );
  };
  const handleChatting = useCallback(() => {
    navigation.navigate('ChatScreen', {
      chatroomId: '',
      selectedAgentIndex: selectedAgentIndex,
    });
  }, [navigation, selectedAgentIndex]);
  const handleCalling = useCallback(() => {
    navigation.navigate('CallScreen', {
      chatroomId: '',
      selectedAgentIndex: selectedAgentIndex,
    });
  }, [navigation, selectedAgentIndex]);
  if (isLoadingPersonas) {
    return <LoaderModal />;
  }
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.background.arcticBlue,
      }}
    >
      <LinearGradient {...HEADER_LINEAR_GRADIENT_PROPS}>
        <View
          style={{
            width: '100%',
            alignItems: 'center',
            paddingTop: 120, //Math.max(110, top),
          }}
        >
          <OutlinedText variant="h2-pro">Choose your AI companion</OutlinedText>
        </View>
        <View style={{ marginTop: dimensions[2.5] }}>
          <View style={{ position: 'relative' }}>
            <Animated.View
              style={{
                paddingLeft: Dimensions.get('window').width / 2.25,
                flexDirection: 'row',
                gap: dimensions[6],
                transform: [{ translateX: translateXAnim }],
              }}
            >
              {personaScreenData?.map((data, index) => {
                return (
                  <TouchableOpacity
                    key={data.personaId + index.toString()}
                    onPress={() => {
                      carouselRef.current?.scrollTo({ index, animated: true });
                    }}
                  >
                    <FastImage
                      source={{ uri: data.personaImage }}
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: borderRadii.full,
                        transform: [
                          { scale: index === selectedAgentIndex ? 1.1 : 1 },
                        ],
                      }}
                    />
                  </TouchableOpacity>
                );
              })}
            </Animated.View>

            <View
              pointerEvents="none"
              style={{
                position: 'absolute',
                left: Dimensions.get('window').width / 2.25 - 8,
                top: -8,
                width: 60,
                height: 60,
                justifyContent: 'center',
                alignItems: 'center',
                borderWidth: 1.6,
                borderColor: colors.background.tidalGreen,
                borderRadius: borderRadii.full,
              }}
            />
          </View>

          <View
            style={{
              paddingHorizontal: dimensions[2],
              paddingVertical: dimensions[1],
              backgroundColor: colors.background.greenOpaque,
              borderWidth: 1,
              borderColor: colors.greenShades.greenDull1,
              borderRadius: borderRadii.md,
              marginTop: dimensions[6],
              alignSelf: 'center',
            }}
          >
            <Animated.Text
              style={{
                fontSize: 14,
                fontFamily: 'GT-Maru-Medium',
                letterSpacing: 0,
                lineHeight: 19,
                color: colors.background.tidalGreen,
                opacity: textOpacityAnim,
              }}
            >
              {
                personaScreenData?.[displayTextIndex]?.personalityDetails
                  ?.personaType
              }
            </Animated.Text>
          </View>
        </View>
        <View style={{ height: 110 }} />
      </LinearGradient>
      <View
        style={{
          transform: [
            {
              rotate: '180deg',
            },
          ],
        }}
      >
        <HeaderBackgroundSvg />
      </View>

      <View
        style={{
          transform: [{ translateY: -150 }],
        }}
      >
        <View
          style={{
            padding: dimensions[3],
            width: window.width * 0.9,
            alignSelf: 'center',
          }}
        >
          <View
            style={{
              marginHorizontal: dimensions[6],
              backgroundColor: colors.primary.blueShadesBlue_0,
              padding: dimensions[3],
              borderTopLeftRadius: borderRadii['3xl'],
              borderTopRightRadius: borderRadii['3xl'],
              paddingBottom: dimensions[10],
              marginBottom: -dimensions[11],
            }}
          >
            <Animated.View style={{ opacity: textOpacityAnim }}>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  alignSelf: 'center',
                }}
              >
                <StyledText
                  variant="h4"
                  style={{
                    color: colors.typography.typoWhite,
                    textAlign: 'center',
                  }}
                >
                  {personaScreenData?.[displayTextIndex]?.personaName}
                  {'  '}
                </StyledText>
                <ActiveTagIcon size={10} />
              </View>
              <StyledText
                variant="b2"
                style={{
                  marginTop: dimensions[1],
                  color: colors.typography.typoWhite,
                  textAlign: 'center',
                }}
              >
                {
                  personaScreenData?.[displayTextIndex]?.personalityDetails
                    ?.topics
                }
              </StyledText>
            </Animated.View>
          </View>
        </View>
        <View style={{ position: 'relative' }}>
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              left: '50%',
              top: dimensions[4],
              marginBottom: dimensions[4],
              width: window.width * 0.9 - dimensions[18],
              height: 336,

              backgroundColor: colors.divider.dividerBlueDiv,
              borderRadius: borderRadii.lg,
              transform: [
                { translateX: -(window.width * 0.9 - dimensions[18]) / 2 },
              ],
              zIndex: 0,
            }}
          />
          <Carousel
            ref={carouselRef}
            pagingEnabled
            snapEnabled
            data={personaScreenData}
            height={360}
            loop={false}
            mode="parallax"
            renderItem={renderItem}
            width={window.width * 0.9}
            modeConfig={{
              parallaxScrollingScale: 0.95,
              parallaxScrollingOffset: 60,
            }}
            style={{
              width: window.width,
              justifyContent: 'center',
              alignItems: 'center',
            }}
            onProgressChange={handleProgressChange}
            onSnapToItem={(index) => {
              setSelectedAgentIndex(index);
              setDisplayTextIndex(index);
              textOpacityAnim.setValue(1);
            }}
          />
        </View>
        <View
          style={{
            padding: dimensions[3],
            width: window.width * 0.9,
            alignSelf: 'center',
          }}
        >
          <View
            style={{
              marginHorizontal: dimensions[6],
              backgroundColor: colors.primary.blueShadesBlue_10,
              padding: dimensions[3],
              borderBottomLeftRadius: borderRadii.lg,
              borderBottomRightRadius: borderRadii.lg,
              paddingTop: dimensions[10],
              marginTop: -dimensions[12],
              flexDirection: 'row',
              alignItems: 'center',
              zIndex: -1,
            }}
          >
            <PrimaryButton
              borderWidth={1.2}
              icon={<ChatIcon />}
              label={'Chat'}
              size={'mdStreach'}
              textColor={colors.primary.yaleBlue}
              variant={'white'}
              wrapperStyle={{ borderColor: colors.primary.yaleBlue }}
              onPress={handleChatting}
            />
            {!!personaScreenData?.[selectedAgentIndex]?.voiceAgentDetails
              ?.voiceEnabled && (
              <>
                <View style={{ width: dimensions[2] }} />
                <PrimaryButton
                  borderWidth={1.2}
                  label={'Call'}
                  size="mdStreach"
                  variant={'aquaGreen'}
                  icon={
                    <Image
                      source={require('@images/invite-crush/call.webp')}
                      style={{
                        width: dimensions[4],
                        height: dimensions[4],
                        tintColor: colors.common.white,
                      }}
                    />
                  }
                  onPress={handleCalling}
                />
              </>
            )}
          </View>
        </View>
      </View>
    </View>
  );
};

export default PersonaSelectionScreen;
const HeaderBackgroundSvg = React.memo(() => {
  return (
    <Svg
      height={dimensions[10]}
      preserveAspectRatio="none"
      viewBox="0 0 1 1"
      width="100%"
    >
      <Path d="M 0,1 Q 0.5,0 1,1" fill={'#093B5D'} strokeWidth={0.01} />
    </Svg>
  );
});
