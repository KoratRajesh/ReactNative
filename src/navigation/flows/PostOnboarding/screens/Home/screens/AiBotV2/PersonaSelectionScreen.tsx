import { ChatIcon, OutlinedText, PrimaryButton, StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { borderRadii, colors, dimensions } from '@foundation';
import { useUserDetailsQuery } from '@hooks';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { LinearGradient, LinearGradientProps } from 'expo-linear-gradient';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Image,
  LayoutAnimation,
  Platform,
  TouchableOpacity,
  UIManager,
  View,
} from 'react-native';
import Carousel, { ICarouselInstance } from 'react-native-reanimated-carousel';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Path, Svg } from 'react-native-svg';
import {
  PERSONA_SCREEN_DATA_FEMALE,
  PERSONA_SCREEN_DATA_MALE,
} from './constants';
import { AIBotV2StackParamList } from './types';

// Enable LayoutAnimation on Android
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
  const navigation =
    useNavigation<NativeStackNavigationProp<AIBotV2StackParamList>>();
  const [selectedAgentIndex, setSelectedAgentIndex] = useState<number>(0);
  const [displayTextIndex, setDisplayTextIndex] = useState<number>(0);
  const { data: userData } = useUserDetailsQuery();
  const { top } = useSafeAreaInsets();
  const gender = userData?.gender;
  const personaScreenData =
    gender === 'Male' ? PERSONA_SCREEN_DATA_MALE : PERSONA_SCREEN_DATA_FEMALE;
  const carouselRef = useRef<ICarouselInstance>(null);

  const translateXAnim = useRef(new Animated.Value(0)).current;
  const textOpacityAnim = useRef(new Animated.Value(1)).current;

  // Animate text container width when text changes
  useEffect(() => {
    LayoutAnimation.configureNext(
      LayoutAnimation.create(
        200,
        LayoutAnimation.Types.easeInEaseOut,
        LayoutAnimation.Properties.scaleXY
      )
    );
  }, [displayTextIndex]);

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
  const renderItem = ({ item, index }) => {
    return (
      <View
        key={index.toString()}
        style={{
          flex: 1,

          justifyContent: 'center',
          alignItems: 'center',
          marginHorizontal: dimensions[7],
          borderRadius: borderRadii.lg,
          overflow: 'hidden',
          backgroundColor: colors.primary.blueShadesBlue_10,
        }}
      >
        <View
          style={{
            backgroundColor: colors.primary.blueShadesBlue_0,
            width: '100%',
            borderRadius: borderRadii.lg,
          }}
        >
          <View style={{ padding: dimensions[3] }}>
            <StyledText
              variant="h4"
              style={{
                color: colors.typography.typoWhite,
                textAlign: 'center',
              }}
            >
              {item.agentName}
            </StyledText>
            <StyledText
              variant="b2"
              style={{
                marginTop: dimensions[1],
                color: colors.typography.typoWhite,
                textAlign: 'center',
              }}
            >
              {item.agentDescription}
            </StyledText>
          </View>
          <View
            style={{
              borderRadius: borderRadii.lg,
              overflow: 'hidden',
            }}
          >
            <FastImage
              source={{ uri: item.agentImage }}
              style={{ height: 360, width: '100%' }}
            />
          </View>
        </View>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            padding: dimensions[2],
            justifyContent: 'space-between',
            width: '100%',
            flex: 1,
          }}
        >
          <PrimaryButton
            borderWidth={1}
            icon={<ChatIcon />}
            label={'Chat'}
            size={'mdStreach'}
            textColor={colors.primary.yaleBlue}
            variant={'white'}
            onPress={handleChatting}
          />
          <View style={{ width: dimensions[2] }} />
          <PrimaryButton
            borderWidth={0}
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
        </View>
      </View>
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
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.background.arcticBlue,
      }}
    >
      <LinearGradient {...HEADER_LINEAR_GRADIENT_PROPS}>
        <View style={{ width: '100%', alignItems: 'center', paddingTop: top }}>
          <OutlinedText>Choose your AI companion</OutlinedText>
        </View>
        <View>
          <View style={{ position: 'relative' }}>
            <Animated.View
              style={{
                paddingLeft: Dimensions.get('window').width / 2.35,
                flexDirection: 'row',
                gap: dimensions[6],
                transform: [{ translateX: translateXAnim }],
              }}
            >
              {personaScreenData.map((data, index) => {
                return (
                  <TouchableOpacity
                    key={data.agentIcon + index.toString()}
                    onPress={() => {
                      setSelectedAgentIndex(index);
                      carouselRef.current?.scrollTo({ index, animated: true });
                    }}
                  >
                    <FastImage
                      source={{ uri: data.agentIcon }}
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
                left: Dimensions.get('window').width / 2.35 - 8,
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
                color: colors.background.tidalGreen,
                opacity: textOpacityAnim,
                fontFamily: 'Satoshi-Bold',
                fontSize: 16,
                fontWeight: '700',
                lineHeight: 21.6,
              }}
            >
              {personaScreenData[displayTextIndex].agentType}
            </Animated.Text>
          </View>
        </View>
        <View style={{ height: 100 }} />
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
          transform: [{ translateY: -100 }],
        }}
      >
        <Carousel
          ref={carouselRef}
          pagingEnabled
          snapEnabled
          data={personaScreenData}
          height={478}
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
