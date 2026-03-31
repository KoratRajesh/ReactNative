import { ReportIcon, StyledText } from '@components';
import { borderRadii, colors, dimensions } from '@foundation';

import MagicWand from '@components/oasis/Icon/MagicWand';
import { useOtherUserDetailsQuery } from '@hooks';
import { UserSentMessage } from '@types';
import { LinearGradient } from 'expo-linear-gradient';
import { useCallback } from 'react';
import { Dimensions, View } from 'react-native';
import MenuOption from '../MenuOption';
import { AIHelperCallbackEnum, type Props } from './types';
import FastImage from '@d11/react-native-fast-image';
const _colors = ['#03253A', '#093B5D'].reverse();
const start = { x: 0, y: 0 };
const end = { x: 0, y: 1 };
const locations = [0, 1];
const ReportMenuOption = ({
  onPressReport,
  label,
  aiHelperCallback,
  type,
  message,
}: Props) => {
  const { data: otherUserData } = useOtherUserDetailsQuery({
    userId: message?.senderId || 0,
  });
  const explainThisText = () => {
    aiHelperCallback?.(AIHelperCallbackEnum.EXPLAIN_TEXT);
  };
  const replyToMessage = () => {
    aiHelperCallback?.(AIHelperCallbackEnum.REPLY_TO_MESSAGE);
  };
  const donotShowAibox = useCallback(
    (message: UserSentMessage, type: string) => {
      if (type === 'text') return false;
      if (type === 'textReply') return message?.reply?.type !== 'text';
      return true;
    },
    []
  );
  if (!aiHelperCallback || donotShowAibox(message, type)) {
    return (
      <View style={{ alignItems: 'center', justifyContent: 'center' }}>
        <MenuOption
          iconPosition="left"
          label={label}
          labelColor={colors.semantics.cinnamonRed}
          icon={
            <View style={{ marginRight: dimensions[2] }}>
              <ReportIcon
                color={colors.semantics.cinnamonRed}
                size={dimensions[4]}
              />
            </View>
          }
          onPress={onPressReport}
        />
      </View>
    );
  }
  return (
    <View style={{ alignItems: 'center', justifyContent: 'center' }}>
      <MenuOption
        iconPosition="left"
        label={label}
        labelColor={colors.semantics.cinnamonRed}
        icon={
          <View style={{ marginRight: dimensions[2] }}>
            <ReportIcon
              color={colors.semantics.cinnamonRed}
              size={dimensions[4]}
            />
          </View>
        }
        onPress={onPressReport}
      />
      <LinearGradient
        colors={_colors}
        end={end}
        locations={locations}
        start={start}
        style={{
          alignItems: 'center',
          justifyContent: 'space-between',
          borderRadius: borderRadii.md,
          padding: dimensions[2],
          width: '100%',
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <FastImage
            source={require('@images/chat-screen/dating-coach.webp')}
            style={{
              width: 15,
              aspectRatio: 1,
            }}
          />
          <StyledText
            style={{
              color: colors.typography.blueDivText,
              marginLeft: dimensions[1],
            }}
          >
            Ask Riya
          </StyledText>
        </View>
        <View style={{ height: dimensions[2] }} />
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <LinearGradient
            colors={['#4A542A', '#768253', '#A0AC7C']}
            end={{ x: 0, y: 0 }}
            locations={[0, 0.4992, 1]}
            start={{ x: 0, y: 1 }} // 0deg = bottom → top
            style={{
              padding: 1.2,
              minHeight: 92,
              borderRadius: borderRadii.sm,
              width: Dimensions.get('window').width * 0.32,
            }}
          >
            <LinearGradient
              colors={_colors}
              locations={locations}
              start={start}
              style={{
                flex: 1,
                padding: dimensions[3],
                borderRadius: 11,
              }}
            >
              <View style={{ marginBottom: dimensions[2] }}>
                <MagicWand
                  fillColor={colors.greenShades.gShadesGreen_9}
                  size={dimensions[4]}
                  strokeColor={colors.greenShades.gShadesGreen_9}
                  strokeWidth={1}
                />
              </View>
              <StyledText
                style={{ color: colors.greenShades.gShadesGreen_9 }}
                variant="b2-m"
                onPress={explainThisText}
              >
                Explain{' '}
                {otherUserData?.otherUserProfile?.gender?.toLowerCase() ==
                'male'
                  ? 'his'
                  : otherUserData?.otherUserProfile?.gender?.toLowerCase() ==
                    'female'
                  ? 'her'
                  : 'their'}{' '}
                message?
              </StyledText>
            </LinearGradient>
          </LinearGradient>

          <View style={{ width: dimensions[2] }} />
          <LinearGradient
            colors={['#4A542A', '#768253', '#A0AC7C']}
            end={{ x: 0, y: 0 }}
            locations={[0, 0.4992, 1]}
            start={{ x: 0, y: 1 }} // 0deg = bottom → top
            style={{
              padding: 1.2,
              minHeight: 92,
              borderRadius: borderRadii.sm,
            }}
          >
            <LinearGradient
              colors={_colors}
              end={end}
              locations={locations}
              start={start}
              style={{
                flex: 1,
                padding: dimensions[3],
                borderRadius: 11,
                width: Dimensions.get('window').width * 0.32,
              }}
            >
              <View style={{ marginBottom: dimensions[2] }}>
                <MagicWand
                  fillColor={colors.greenShades.gShadesGreen_9}
                  size={dimensions[4]}
                  strokeColor={colors.greenShades.gShadesGreen_9}
                  strokeWidth={1}
                />
              </View>
              <StyledText
                style={{ color: colors.greenShades.gShadesGreen_9 }}
                variant="b2-m"
                onPress={replyToMessage}
              >
                Reply to{' '}
                {otherUserData?.otherUserProfile?.gender?.toLowerCase() ==
                'male'
                  ? 'his'
                  : otherUserData?.otherUserProfile?.gender?.toLowerCase() ==
                    'female'
                  ? 'her'
                  : 'their'}{' '}
                message?
              </StyledText>
            </LinearGradient>
          </LinearGradient>
        </View>
      </LinearGradient>
    </View>
  );
};

export default ReportMenuOption;
