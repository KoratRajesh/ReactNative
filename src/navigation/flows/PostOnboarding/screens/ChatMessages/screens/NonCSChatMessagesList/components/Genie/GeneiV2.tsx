import { ArrowDivider, StyledText } from '@components';
import { MessageIcon, WriteIcon } from '@components/oasis/Icon/OtherIcons';
import FastImage from '@d11/react-native-fast-image';
import { borderRadii, colors, dimensions } from '@foundation';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Keyboard,
  Platform,
  Pressable,
  ScrollView,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { ImageSendButton } from '../../../../components';
import { NewGenieViewProps } from './types';

const GnieV2 = ({ avatarUrl, onClose }: NewGenieViewProps) => {
  const bottomOffset = useRef(new Animated.Value(0)).current;
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  useEffect(() => {
    const showEvent =
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent =
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const showListener = Keyboard.addListener(showEvent, (e) => {
      setKeyboardVisible(true);
      Animated.timing(bottomOffset, {
        toValue: e.endCoordinates.height,
        duration: e.duration || 250,
        useNativeDriver: false,
      }).start();
    });

    const hideListener = Keyboard.addListener(hideEvent, (e) => {
      setKeyboardVisible(false);
      Animated.timing(bottomOffset, {
        toValue: 0,
        duration: e.duration || 250,
        useNativeDriver: false,
      }).start();
    });

    return () => {
      showListener.remove();
      hideListener.remove();
    };
  }, [bottomOffset]);

  return (
    <Pressable
      style={{ flex: 1 }}
      onPress={() => {
        Keyboard.dismiss();
        onClose?.();
      }}
    >
      <BlurView
        experimentalBlurMethod="dimezisBlurView"
        intensity={100}
        style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}
        tint="dark"
      />
      <Animated.View
        style={{
          position: 'absolute',
          bottom: bottomOffset,
          left: 0,
          right: 0,
        }}
      >
        <RiyaHeaderSection />
        <QuickActionsSection
          avatarUrl={avatarUrl}
          keyboardVisible={keyboardVisible}
        />
      </Animated.View>
    </Pressable>
  );
};

export default React.memo(GnieV2);

const RiyaHeaderSection = React.memo(() => {
  return (
    <View style={{ alignItems: 'center', justifyContent: 'center' }}>
      <FastImage
        source={require('@images/chat-screen/dating-coach.webp')}
        style={{ height: 96, aspectRatio: 1 }}
      />
      <StyledText
        style={{
          marginTop: dimensions[4],
          color: colors.typography.typoWhite,
        }}
      >
        {'I’m Riya, Your dating coach'}
      </StyledText>
    </View>
  );
});

const QuickActionsSection = React.memo(
  ({
    avatarUrl,
    keyboardVisible,
  }: {
    avatarUrl?: string;
    keyboardVisible: boolean;
  }) => {
    const [chatMessage, setChatMessage] = useState('');
    const quickActionsOpacity = useRef(new Animated.Value(1)).current;
    const quickActionsMaxHeight = useRef(new Animated.Value(300)).current;

    useEffect(() => {
      Animated.parallel([
        Animated.timing(quickActionsOpacity, {
          toValue: keyboardVisible ? 0 : 1,
          duration: 200,
          useNativeDriver: false,
        }),
        Animated.timing(quickActionsMaxHeight, {
          toValue: keyboardVisible ? 0 : 300,
          duration: 200,
          useNativeDriver: false,
        }),
      ]).start();
    }, [keyboardVisible, quickActionsMaxHeight, quickActionsOpacity]);
    const blueWithOpacity = '#DEEDF714';
    const actions = [
      {
        title: 'Conversation starter',
        icon: <MessageIcon />,
        disabled: false,
      },
      {
        title: 'Profile summary',
        icon: (
          <FastImage
            source={{ uri: avatarUrl || '' }}
            style={{
              width: dimensions[5],
              aspectRatio: 1,
              borderRadius: borderRadii.full,
            }}
          />
        ),
        disabled: false,
      },
      {
        title: 'How to reply her?',
        disabled: true,
        icon: <WriteIcon />,
      },
      {
        title: 'Explain her message',
        disabled: true,
      },
    ];
    return (
      <Pressable
        style={{
          width: '100%',
          marginTop: dimensions[4],
          borderTopRightRadius: borderRadii.md,
          borderTopLeftRadius: borderRadii.md,
          overflow: 'hidden',
        }}
      >
        <LinearGradient
          colors={['#0A273E', '#071C2C', '#061C2C', '#030B11', '#050505']}
          end={{ x: 0, y: 1 }}
          start={{ x: 0, y: 0 }}
        >
          <Animated.View
            style={{
              opacity: quickActionsOpacity,
              maxHeight: quickActionsMaxHeight,
              overflow: 'hidden',
            }}
          >
            <View
              style={{
                width: '100%',
                alignItems: 'center',
                flexDirection: 'row',
                justifyContent: 'center',
                marginTop: dimensions[4],
                gap: dimensions[5],
              }}
            >
              <ArrowDivider />
              <StyledText
                style={{ color: colors.typography.typoSecondary }}
                variant="h4"
              >
                Quick actions
              </StyledText>
              <ArrowDivider />
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ width: '100%', marginTop: dimensions[6] }}
            >
              {actions.map((action) => (
                <TouchableOpacity
                  key={action.title}
                  disabled={action.disabled}
                  style={{
                    borderRadius: borderRadii.md,
                    borderWidth: 1.2,
                    borderColor: colors.divider.dividerWhiteDiv,
                    width: 128,
                    alignItems: 'center',
                    justifyContent: 'center',
                    paddingHorizontal: dimensions[4],
                    paddingVertical: dimensions[2],
                    marginLeft: dimensions[4],
                  }}
                >
                  {action.icon}
                  <StyledText
                    variant="b2-m"
                    style={{
                      color: colors.typography.typoWhite,
                      textAlign: 'center',
                      marginTop: dimensions[2],
                    }}
                  >
                    {action.title}
                  </StyledText>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </Animated.View>
          <View
            style={{
              flex: 1,
              gap: dimensions[1],
              backgroundColor: blueWithOpacity,
              marginHorizontal: dimensions[4],
              borderRadius: borderRadii.md,
              marginTop: dimensions[7],
              paddingVertical: dimensions[3],
            }}
          >
            <StyledText
              variant="b1-m"
              style={{
                textAlign: 'center',
                color: colors.typography.typoWhite,
              }}
            >
              You can ask
            </StyledText>
            <StyledText
              variant="b2"
              style={{
                textAlign: 'center',
                color: colors.typography.blueDisabled_2,
              }}
            >
              💬 When should I text again?
            </StyledText>
          </View>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              marginHorizontal: dimensions[4],
              marginVertical: dimensions[3],
              borderRadius: borderRadii.full,
              borderWidth: 1,
              borderColor: colors.divider.dividerWhiteDiv,
              paddingHorizontal: dimensions[3],
              paddingVertical: dimensions[2],
              backgroundColor: colors.background.white,
            }}
          >
            <TextInput
              multiline
              placeholder="Ask riya..."
              placeholderTextColor={colors.typography.tDisabled}
              value={chatMessage}
              style={{
                flex: 1,
                color: colors.typography.typoWhite,
              }}
              onChangeText={setChatMessage}
            />
            {chatMessage.length === 0 ? (
              <ImageSendButton onSend={() => {}} />
            ) : (
              <TouchableOpacity>
                <FastImage
                  source={require('@images/chat-screen/sendbutton.webp')}
                  style={{ width: dimensions[6], height: dimensions[6] }}
                />
              </TouchableOpacity>
            )}
          </View>
        </LinearGradient>
      </Pressable>
    );
  }
);
