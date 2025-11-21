import { View, ViewStyle } from 'react-native';

import FastImage from '@d11/react-native-fast-image';

import { Show, StyledText } from '@components';

import styles from './styles';

import type { Props } from './types';
import { colors } from '@foundation';
import ComplimentSection from '../../ComplimentSection';
import NudgeFillPrompt from '../../NudgeFillPrompt';
import { ReplyButtonView } from '../..';
import { ProfileSectionReplyMeta } from 'types/Chat/Message/UserSentMessage';
import { useMemo } from 'react';
// yo
const PromptAnswerField = ({
  answer,
  prompt,
  variant,
  index,
  matchType,
  matchUserPic,
  nudgeMessage = '',
  nudgeHighlightedWords = [],
  showPromtNudge = false,
  likeSectionButton,
  isPokeProfile,
  showReplyButton = false,
}: Props) => {
  const backgroundStyles = {
    backgroundColor:
      variant === 'blue'
        ? colors.common.white
        : colors.greenShades.matchRecCard,
  };
  const source =
    variant === 'blue'
      ? require('@images/common/quoteBlue.webp')
      : require('@images/common/quoteGreen.webp');

  const bottomBorderStyles: ViewStyle = {
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
  };

  const showComplimentSection =
    variant == 'green' && matchType === 'pending' && !isPokeProfile;

  const metaData = useMemo<ProfileSectionReplyMeta | undefined>(() => {
    return {
      complimentedOnAsset: {
        id: index,
        meta: {
          bio: answer,
          prompt,
        },
      },
      section: 'PROMPTS',
      meta: {
        prompts: {
          bio: answer,
          prompt,
        },
      },
    };
  }, [answer, index, prompt]);

  return (
    <View>
      <View style={{ gap: showReplyButton ? 0 : 1.5, zIndex: 1 }}>
        <View
          style={[
            styles.innerWrapper,
            backgroundStyles,
            !(showComplimentSection || showReplyButton)
              ? bottomBorderStyles
              : null,
          ]}
        >
          <FastImage
            resizeMode="contain"
            source={source}
            style={styles.quoteImage}
          />

          <StyledText style={styles.prompt} variant="b2-m">
            {prompt}
          </StyledText>
          <StyledText style={styles.answer} variant="h4">
            {answer}
          </StyledText>
          <Show when={!!likeSectionButton}>
            <View style={styles.likeThumbIconWrap}>{likeSectionButton}</View>
          </Show>
        </View>
        <Show
          when={showComplimentSection}
          fallback={
            <Show when={showReplyButton}>
              <ReplyButtonView
                borderRadius={16}
                meta={metaData}
                section="PROMPTS"
                variant={variant}
              />
            </Show>
          }
        >
          <ComplimentSection
            borderRadius={16}
            meta={{ index }}
            section="PROMPTS"
            variant={variant}
          />
        </Show>
      </View>
      <Show when={showPromtNudge}>
        <NudgeFillPrompt
          borderRadius={16}
          matchUserPic={matchUserPic}
          nudgeHighlightedWords={nudgeHighlightedWords}
          nudgeMessage={nudgeMessage}
          variant={variant}
        />
      </Show>
    </View>
  );
};

export default PromptAnswerField;
