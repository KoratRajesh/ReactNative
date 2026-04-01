import { Show, StyledText } from '@components';
import { colors } from '@foundation';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useCallback, useMemo, useState } from 'react';
import { LayoutChangeEvent, View } from 'react-native';
import { ComplimentSection, ReplyButtonView } from '../..';
import { ProfileSectionReplyMeta } from 'types/Chat/Message/UserSentMessage';
import FastImage from '@d11/react-native-fast-image';
import { styles } from './styles';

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
  isShowReplyButton = false,
  source,
}: {
  bioPromptResponses: BioWidgetPrompts[];
  variant: 'green' | 'blue';
  matchType: 'pending' | 'schmooze';
  isPokeProfile: boolean;
  isShowReplyButton?: boolean;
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
    <View style={styles.container}>
      <View
        style={[
          styles.cardBackground1,
          {
            backgroundColor:
              variant === 'blue'
                ? colors.background.arcticBlue_1
                : colors.background.tidalGreen_1,
            borderColor:
              variant === 'blue'
                ? colors.background.arcticBlue
                : colors.background.tidalGreen,
          },
        ]}
      />

      <View
        style={[
          styles.cardBackground2,
          {
            backgroundColor:
              variant === 'blue'
                ? colors.background.arcticBlue_1
                : colors.background.tidalGreen_1,
            borderColor:
              variant === 'blue'
                ? colors.background.arcticBlue
                : colors.background.tidalGreen,
          },
        ]}
      />

      <View
        style={[
          styles.cardMain,
          {
            borderColor:
              variant === 'blue'
                ? colors.background.arcticBlue
                : colors.background.tidalGreen,
          },
        ]}
      >
        {variant === 'blue' ? (
          <FastImage
            resizeMode="cover"
            source={require('@images/common/blue-gradient.png')}
            style={styles.blueGradient}
          />
        ) : (
          <FastImage
            resizeMode="cover"
            source={require('@images/common/green-gradient.png')}
            style={styles.greenGradient}
          />
        )}
        <View style={styles.rowContainer}>
          <View style={styles.dotsContainer}>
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
                style={[
                  styles.dot,
                  {
                    height: DOT_HEIGHT,
                    marginTop: i === 0 ? 0 : DOT_MARGIN_TOP,
                  },
                ]}
              />
            ))}
          </View>
          <View
            style={styles.textContentContainer}
            onLayout={onTextContentLayout}
          >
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
            <StyledText style={styles.responseText} variant="b1-m">
              {
                bioPromptResponses.find(
                  (prompt) => prompt.prompt?.toLowerCase() === 'bio'
                )?.response
              }
            </StyledText>
          </View>
        </View>
        {variant != 'blue' && source != 'self' && (
          <Show when={showComplimentSection}>
            <View style={styles.dividerWrapper}>
              <View style={styles.divider} />
              <View style={styles.complimentRow}>
                <ComplimentSection
                  bgColor={'transparent'}
                  borderRadius={16}
                  meta={{ index }}
                  section="BIO"
                  variant={variant}
                />
              </View>
            </View>
          </Show>
        )}
        <Show when={isShowReplyButton}>
          <ReplyButtonView
            bgColor={'transparent'}
            borderRadius={16}
            meta={metaData}
            section="BIO"
            variant={variant}
          />
        </Show>
      </View>
    </View>
  );
};

export default React.memo(BioWidget);
