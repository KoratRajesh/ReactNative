import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, View } from 'react-native';
import styles from './styles';
import { Props } from './types';
import { BotIcon, MagicWandIcon, Show, StyledText } from '@components';
import { colors } from '@foundation';

const ImproveYourProfileCard = ({
  onPressImproveMyBio,
  onPressAIPhotopicker,
  showAiPhoto,
  showPromptAi,
}: Props) => {
  // useEffect(() => {
  //   AnalyticsManager.logEvent({
  //     eventType: EventEnum.ProfileRatingModal,
  //     eventName: 'Appeared',
  //   });
  // }, []);

  return (
    <View style={styles.wrapper}>
      <LinearGradient
        colors={['#093B5D', '#03253A']}
        style={styles.progressBg}
      />
      <View style={styles.infoWrap}>
        <View style={styles.headerWrap}>
          <BotIcon color={colors.typography.blueDisabled_2} size={14} />
          <StyledText style={styles.headerTetx} variant="b2-m">
            Improve your profile
          </StyledText>
        </View>
        <View style={styles.buttonWrap}>
          <Show when={showAiPhoto}>
            <OptionsView
              title="AI Photo selector"
              onPress={onPressAIPhotopicker}
            />
          </Show>
          <Show when={showPromptAi}>
            <OptionsView title="Improve my bio" onPress={onPressImproveMyBio} />
          </Show>
        </View>
      </View>
    </View>
  );
};

const OptionsView = ({
  title,
  onPress,
}: {
  title: string;
  onPress: () => void;
}) => {
  return (
    <Pressable style={styles.btnWrap} onPress={onPress}>
      <LinearGradient
        colors={['#A0AC7C', '#768253', '#4A542A']}
        style={styles.btnBg}
      />
      <View style={styles.btnInside}>
        <LinearGradient
          colors={['#FFFFFF00', '#FFFFFF00', '#FFFFFF50', '#FFFFFF']}
          style={[styles.btnBg, { opacity: 0.12 }]}
        />
        <MagicWandIcon
          fillColor={colors.background.tidalGreen}
          size={16}
          strokeColor={colors.background.tidalGreen}
        />
        <StyledText
          style={{ color: colors.greenShades.gShadesGreen_8 }}
          variant="b2-m"
        >
          {title}
        </StyledText>
      </View>
    </Pressable>
  );
};

export default ImproveYourProfileCard;
