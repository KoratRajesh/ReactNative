import { LinearGradient } from 'expo-linear-gradient';
import {
  BotIcon,
  Divider,
  EditIcon,
  IconButton,
  Show,
  StyledText,
} from '@components';
import { Pressable, View } from 'react-native';
import { colors, dimensions } from '@foundation';

// import FastImage from '@d11/react-native-fast-image';
import { Props } from './types';
import styles from './styles';
import { useAiProfileFeatureStatus, useAIPromptCache } from '@hooks';
import { useMemo } from 'react';

const SinglePrompt = ({ prompt, onPressEdit, onPressAi }: Props) => {
  const { data: aiCache } = useAIPromptCache();
  const showAiNudge = useMemo(() => {
    const isSuperbAnswer = aiCache?.cache.some(
      (item) => item.prompt === prompt.prompt && !prompt.is_external
    );
    return !isSuperbAnswer;
  }, [aiCache?.cache, prompt.is_external, prompt.prompt]);

  const { isAiProfileLifetime } = useAiProfileFeatureStatus();
  const showAiMode = !prompt.is_external && showAiNudge && isAiProfileLifetime;
  return (
    <View>
      <Show when={showAiMode}>
        <Pressable style={styles.aiPickerWrap} onPress={onPressAi}>
          <LinearGradient
            colors={['#03253A', '#093B5D']}
            style={styles.gradientBg}
          />
          <View style={{ flexDirection: 'row', gap: 6 }}>
            <BotIcon color={colors.background.tidalGreen} size={12} />
            <StyledText style={styles.aiPickerTetx}>
              MAKE IT BETTER WITH AI
            </StyledText>
          </View>
        </Pressable>
      </Show>
      <View
        style={[
          styles.wrapper,
          {
            marginBottom: showAiMode ? 22 : 0,
            paddingBottom: showAiMode ? 2 : 0,
          },
        ]}
      >
        <View style={styles.topWrapper}>
          <StyledText style={styles.prompt} variant="b2-b">
            {prompt.prompt}
          </StyledText>
          <IconButton
            icon={<EditIcon color={colors.common.white} size={dimensions[3]} />}
            size="md"
            onPress={onPressEdit}
          />
        </View>
        <Divider color={colors.divider.dividerWhiteDiv} />
        <View style={styles.bottomWrapper}>
          <StyledText
            style={[styles.prompt, { color: colors.typography.onyx }]}
            variant="b2-m"
          >
            {prompt.response}
          </StyledText>
        </View>
        {/* <Show when={!prompt.is_external && showAiNudge}>
          <Pressable
            style={[styles.bottomRadius, styles.aiWrapper]}
            onPress={onPressAi}
          >
            <FastImage
              source={require('@images/ai-bot-screen/ai-bot-icon-square.webp')}
              style={{
                height: 20,
                width: 20,
              }}
            />
            <StyledText style={styles.aiText} variant="b2-m">
              {`Make it better with AI`}
            </StyledText>
          </Pressable>
        </Show> */}
      </View>
    </View>
  );
};

export default SinglePrompt;
