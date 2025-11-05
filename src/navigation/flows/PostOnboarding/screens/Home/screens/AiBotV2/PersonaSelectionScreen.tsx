import { OutlinedText, StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { borderRadii, colors, dimensions } from '@foundation';
import { useUserDetailsQuery } from '@hooks';
import { LinearGradient, LinearGradientProps } from 'expo-linear-gradient';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Path, Svg } from 'react-native-svg';
import {
  PERSONA_SCREEN_DATA_FEMALE,
  PERSONA_SCREEN_DATA_MALE,
} from './constants';
const HEADER_LINEAR_GRADIENT_PROPS = {
  colors: ['#032235', '#093B5D'],
  start: { x: 0.5, y: 0 },
  end: { x: 0.5, y: 1 },
  style: { gap: 18 },
} as LinearGradientProps;
const PersonaSelectionScreen = () => {
  const [selectedAgentIndex, setSelectedAgentIndex] = useState<number>(0);
  const { data: userData } = useUserDetailsQuery();
  const { top } = useSafeAreaInsets();
  const gender = userData?.gender;
  const personaScreenData =
    gender === 'Male' ? PERSONA_SCREEN_DATA_MALE : PERSONA_SCREEN_DATA_FEMALE;

  const translateXAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(translateXAnim, {
      toValue: -selectedAgentIndex * (44 + dimensions[6]), // item width + gap
      useNativeDriver: true,
      damping: 20,
      stiffness: 120,
    }).start();
  }, [selectedAgentIndex, translateXAnim]);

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
                  style={
                    index == selectedAgentIndex
                      ? {
                          padding: dimensions[1],
                          borderWidth: 1.6,
                          borderColor: colors.background.tidalGreen,
                          borderRadius: borderRadii.full,
                          transform: [{ scale: 1.1 }],
                        }
                      : {}
                  }
                  onPress={() => {
                    setSelectedAgentIndex(index);
                  }}
                >
                  <FastImage
                    source={{ uri: data.agentIcon }}
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: borderRadii.full,
                    }}
                  />
                </TouchableOpacity>
              );
            })}
          </Animated.View>

          <View
            style={{
              paddingHorizontal: dimensions[2],
              paddingVertical: dimensions[1],
              backgroundColor: colors.background.greenOpaque,
              borderWidth: 1,
              borderColor: colors.greenShades.greenDull1,
              borderRadius: borderRadii.md,
              marginTop: dimensions[3],
              alignSelf: 'center',
            }}
          >
            <StyledText
              style={{ color: colors.background.tidalGreen }}
              variant="h4"
            >
              {personaScreenData[selectedAgentIndex].agentType}
            </StyledText>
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
      />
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
