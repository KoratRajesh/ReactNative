import { Show, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import React, { useMemo } from 'react';
import { View } from 'react-native';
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
}: {
  bioPromptResponses: BioWidgetPrompts[];
  variant: 'green' | 'blue';
  matchType: 'pending' | 'schmooze';
  isPokeProfile: boolean;
  showReplyButton?: boolean;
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
    return {
      complimentedOnAsset: {
        id: index,
        meta: {
          bio: bioPromptResponses.find(
            (prompts) =>
              prompts.prompt?.toLowerCase() === 'bio' && !prompts.isExternal
          )?.response,
          prompt: 'Bio',
        },
      },
      section: 'BIO',
      meta: {
        prompts: {
          bio: bioPromptResponses.find(
            (prompts) =>
              prompts.prompt?.toLowerCase() === 'bio' && !prompts.isExternal
          )?.response,
          prompt: 'Bio',
        },
      },
    };
  }, [bioPromptResponses, index]);
  if (!isBioAvailable) return null;
  return (
    <View style={{ paddingVertical: 12, paddingHorizontal: 8 }}>
      <View
        style={{
          position: 'absolute',
          top: 12,
          left: dimensions[4],
          right: dimensions[4],
          bottom: 12,
          backgroundColor:
            variant === 'blue'
              ? colors.background.arcticBlue_1
              : colors.background.tidalGreen_1,
          borderRadius: 16,
          borderWidth: 1,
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
          left: dimensions[4],
          right: dimensions[4],
          bottom: 12,
          backgroundColor:
            variant === 'blue'
              ? colors.background.arcticBlue_1
              : colors.background.tidalGreen_1,
          borderRadius: 16,
          borderWidth: 1,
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
          borderWidth: 1,
          borderColor:
            variant === 'blue'
              ? colors.background.arcticBlue
              : colors.background.tidalGreen,
          gap: dimensions[3],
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
              borderRadius: 16,
              borderWidth: 1,
              borderColor: colors.background.arcticBlue,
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
              borderWidth: 1,
              borderColor: colors.background.arcticBlue,
            }}
          />
        )}
        <View
          style={{
            flexDirection: 'row',
            paddingHorizontal: dimensions[5],
            paddingVertical: dimensions[4],
          }}
        >
          <View
            style={{
              justifyContent: 'space-between',
              marginRight: dimensions[3],
              alignItems: 'center',
            }}
          >
            {[...Array(5)].map((_, index) => (
              <View
                key={index.toString()}
                style={{
                  width: 11.06,
                  height: 10.93,
                  borderRadius: 2.21,
                  marginTop: dimensions[1],
                  backgroundColor:
                    variant === 'blue'
                      ? colors.background.arcticBlue_2
                      : colors.background.tidalGreen_2,
                }}
              />
            ))}
          </View>
          <View style={{ gap: dimensions[2] }}>
            <StyledText
              variant="b-ultra"
              style={{
                color: colors.primary.yaleBlue,
              }}
            >
              Bio
            </StyledText>
            <StyledText variant="b1-m">
              {bioPromptResponses.find((prompt) => prompt.prompt === 'Bio')
                ?.response + '0s9is'}
            </StyledText>
          </View>
        </View>
        {variant != 'blue' && (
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
