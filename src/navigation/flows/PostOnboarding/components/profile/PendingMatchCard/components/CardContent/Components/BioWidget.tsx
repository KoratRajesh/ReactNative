import { Show, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useCallback, useMemo, useState } from 'react';
import { Dimensions, LayoutChangeEvent, View } from 'react-native';
import { ComplimentSection, ReplyButtonView } from '../..';
import { ProfileSectionReplyMeta } from '@types/Chat/Message/UserSentMessage';
import FastImage from '@d11/react-native-fast-image';
type BioWidgetPrompts = {
  prompt: string;
  response: string;
  isExternal?: boolean | undefined;
};
const BioWidget = ({
  bioPromptResponses,
  variant,
  matchType,
  isPokeProfile,
  showReplyButton = false,
  source,
}: {
  bioPromptResponses: BioWidgetPrompts[];
  variant: 'green' | 'blue';
  matchType: 'pending' | 'schmooze';
  isPokeProfile: boolean;
  showReplyButton?: boolean;
  source?: 'self' | 'other';
}) => {
  const showComplimentSection =
    variant == 'green' && matchType === 'pending' && !isPokeProfile;
  const isBioAvailable = useMemo(
    () =>
      bioPromptResponses.find(
        (prompts) =>
          prompts.prompt?.toLowerCase() === 'bio' && !prompts.isExternal
      ),
    [bioPromptResponses]
  );
  const index = useMemo(
    () =>
      bioPromptResponses.findIndex(
        (prompts) =>
          prompts.prompt?.toLowerCase() === 'bio' && !prompts.isExternal
      ),
    [bioPromptResponses]
  );
  const metaData = useMemo<ProfileSectionReplyMeta | undefined>(() => {
    const bioResponse =
      bioPromptResponses.find(
        (prompts) =>
          prompts.prompt?.toLowerCase() === 'bio' && !prompts.isExternal
      )?.response ?? '';
    return {
      complimentedOnAsset: {
        id: index,
        meta: {
          bio: bioResponse,
          prompt: 'Bio',
        },
      },
      section: 'BIO',
      meta: {
        prompts: {
          bio: bioResponse,
          prompt: 'Bio',
        },
      },
    };
  }, [bioPromptResponses, index]);

  const DOT_HEIGHT = 11;
  const DOT_MARGIN_TOP = 12;
  const DOT_STRIDE = DOT_HEIGHT + DOT_MARGIN_TOP;
  const MIN_DOTS = 3;
  const [dotCount, setDotCount] = useState(MIN_DOTS);
  const onTextContentLayout = useCallback(
    (e: LayoutChangeEvent) => {
      const height = e.nativeEvent.layout.height;
      const computed = Math.ceil(height / DOT_STRIDE);
      setDotCount(Math.max(MIN_DOTS, computed));
    },
    [DOT_STRIDE]
  );

  if (!isBioAvailable) return null;

  return (
    <View
      style={{
        paddingVertical: 12,
        paddingHorizontal: dimensions[4],
      }}
    >
      <View
        style={{
          position: 'absolute',
          top: 12,
          left: dimensions[8],
          right: dimensions[8],
          bottom: 12,
          backgroundColor:
            variant === 'blue'
              ? colors.background.arcticBlue_1
              : colors.background.tidalGreen_1,
          borderRadius: 16,
          borderWidth: 1.6,
          borderColor:
            variant === 'blue'
              ? colors.background.arcticBlue
              : colors.background.tidalGreen,
          transform: [{ rotate: '8deg' }],
        }}
      />

      <View
        style={{
          position: 'absolute',
          top: 12,
          left: dimensions[6],
          right: dimensions[6],
          bottom: 12,
          backgroundColor:
            variant === 'blue'
              ? colors.background.arcticBlue_1
              : colors.background.tidalGreen_1,
          borderRadius: 16,
          borderWidth: 1.6,
          borderColor:
            variant === 'blue'
              ? colors.background.arcticBlue
              : colors.background.tidalGreen,
          transform: [{ rotate: '4deg' }],
        }}
      />

      <View
        style={{
          width: '100%',
          minHeight: 116,
          backgroundColor: colors.background.white,
          borderRadius: 16,
          borderColor:
            variant === 'blue'
              ? colors.background.arcticBlue
              : colors.background.tidalGreen,
          borderWidth: 1.6,
          gap: dimensions[3],
          overflow: 'hidden',
        }}
      >
        {variant === 'blue' ? (
          <FastImage
            resizeMode="cover"
            source={require('@images/common/blue-gradient.png')}
            style={{
              flex: 1,
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              // borderRadius: 16,
            }}
          />
        ) : (
          <FastImage
            resizeMode="cover"
            source={require('@images/common/green-gradient.png')}
            style={{
              flex: 1,
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              borderRadius: 16,
            }}
          />
        )}
        <View
          style={{
            flexDirection: 'row',
            paddingHorizontal: dimensions[4],
            paddingVertical: dimensions[4],
          }}
        >
          <View
            style={{
              justifyContent: 'flex-start',
              marginRight: dimensions[3],
              alignItems: 'center',
            }}
          >
            {[...Array(dotCount)].map((_, i) => (
              <LinearGradient
                key={i.toString()}
                end={{ x: 0, y: 0 }}
                start={{ x: 1, y: 0 }}
                colors={
                  variant === 'blue'
                    ? ['#b2cada', '#b2cada']
                    : ['#CADE8A', '#CADE8A']
                }
                style={{
                  width: 11.06,
                  height: DOT_HEIGHT,
                  borderRadius: 2.21,
                  marginTop: i === 0 ? 0 : DOT_MARGIN_TOP,
                }}
              />
            ))}
          </View>
          <View style={{ gap: dimensions[2] }} onLayout={onTextContentLayout}>
            <StyledText
              variant="b-ultra"
              style={{
                color:
                  variant === 'blue'
                    ? colors.primary.yaleBlue
                    : colors.greenShades.gShadesGreen_4,
              }}
            >
              Bio
            </StyledText>
            <StyledText
              style={{ maxWidth: Dimensions.get('window').width * 0.75 }}
              variant="b1-m"
            >
              {
                bioPromptResponses.find(
                  (prompt) => prompt.prompt?.toLowerCase() === 'bio'
                )?.response
              }
            </StyledText>
          </View>
        </View>
        {variant != 'blue' && source != 'self' && (
          <View style={{}}>
            <View
              style={{
                height: 1.2,
                backgroundColor: colors.greenShades.greenDull2,
              }}
            />
            <View
              style={{
                gap: dimensions[2],
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                alignSelf: 'flex-end',
              }}
            >
              <Show
                when={showComplimentSection}
                fallback={
                  <Show when={showReplyButton}>
                    <ReplyButtonView
                      bgColor={'transparent'}
                      borderRadius={16}
                      meta={metaData}
                      section="BIO"
                      variant={variant}
                    />
                  </Show>
                }
              >
                <ComplimentSection
                  bgColor={'transparent'}
                  borderRadius={16}
                  meta={{ index }}
                  section="BIO"
                  variant={variant}
                />
              </Show>
            </View>
          </View>
        )}
      </View>
    </View>
  );
};

export default React.memo(BioWidget);
