import { View, Pressable } from 'react-native';
import styles from './styles';
import { Props } from './types';
import {
  ComplimentStrokeIcon,
  PrimaryButton,
  Show,
  StyledText,
  SupervibeIcon,
  VideoContent,
} from '@components';
import { colors } from '@foundation';

const ShortcutNudgeModal = ({
  availableCompliment,
  availableSupervibe,
  onPressCompliment,
  onPressSupervibe,
  onDismiss,
}: Props) => {
  const title = `Want to impress your match?`;

  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.bgWrapper} onPress={onDismiss} />
      <View style={styles.innerWrapper}>
        <VideoContent
          muted
          repeat
          paused={false}
          resizeMode="cover"
          source={require('@assets/videos/shortcut/impress.mp4')}
          style={styles.impressVideo}
        />
        <StyledText style={styles.infoText} variant="h2">
          {title}
        </StyledText>
        <View style={styles.buttonWrap}>
          <Show
            when={availableCompliment === 0 && availableSupervibe === 0}
            fallback={
              <PrimaryButton
                icon={<ComplimentStrokeIcon />}
                size="lg"
                label={
                  availableCompliment === 0
                    ? 'Send Compliment'
                    : 'Send Supervibe'
                }
                onPress={
                  availableCompliment === 0
                    ? onPressCompliment
                    : onPressSupervibe
                }
              />
            }
          >
            <PrimaryButton
              icon={<ComplimentStrokeIcon />}
              label="Send Compliment"
              size="lg"
              onPress={onPressCompliment}
            />
            <Pressable
              style={styles.supervibeButton}
              onPress={onPressSupervibe}
            >
              <SupervibeIcon color={colors.primary.yaleBlue} />
              <StyledText style={{ color: colors.primary.yaleBlue }}>
                Send Supervibe
              </StyledText>
            </Pressable>
          </Show>
        </View>
      </View>
    </View>
  );
};

export default ShortcutNudgeModal;
