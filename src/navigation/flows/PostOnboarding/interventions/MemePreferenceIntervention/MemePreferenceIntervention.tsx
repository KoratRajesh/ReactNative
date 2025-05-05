import {
  BaseButton,
  HighlightedText,
  PreferenceIcon,
  Show,
  StyledText,
} from '@components';
import { Pressable, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import styles from './styles';
import { colors, dimensions } from '@foundation';
import { LinearGradient } from 'expo-linear-gradient';
import { Props } from './types';
import Constants from 'expo-constants';

const MIN_MEME_VIBE_SELECTIONS: number =
  Constants.expoConfig?.extra?.userMemeVibeMinCount;

const MemePreferenceIntervention = ({
  onClickSetPreference,
  onClose,
  forUpdate,
}: Props) => {
  return (
    <View>
      <LinearGradient
        locations={[0, 0.1, 0.4, 0.6, 1]}
        style={styles.wraper}
        colors={[
          'rgba(222, 237, 247, 0)',
          'rgba(222, 237, 247, 0.8)',
          'rgba(222, 237, 247, 0.96)',
          'rgba(222, 237, 247, 1)',
          'rgba(222, 237, 247, 1)',
        ]}
      />
      <Pressable style={styles.outerWrapper} onPress={onClose}>
        <View style={styles.contentWrapper}>
          <FastImage
            resizeMode="contain"
            source={require('@images/interventions/meme-pref.webp')}
            style={styles.imageTile}
          />
          <View style={{ gap: dimensions[2] }}>
            <Show
              when={forUpdate}
              fallback={
                <HighlightedText
                  color={colors.primary.blueShadesBlue_4}
                  colorVariant="b-ultra"
                  coloredWords={['new Meme Vibe']}
                  style={{ textAlign: 'center' }}
                  text={`Check out the new Meme Vibe and pick ${MIN_MEME_VIBE_SELECTIONS} categories`}
                  variant="b-ultra"
                />
              }
            >
              <HighlightedText
                color={colors.primary.blueShadesBlue_4}
                colorVariant="b-ultra"
                coloredWords={['Meme Vibe']}
                style={{ textAlign: 'center' }}
                text={`Update your Meme Vibe, pick ${MIN_MEME_VIBE_SELECTIONS} categories to continue`}
                variant="b-ultra"
              />
            </Show>
            <Show when={!forUpdate}>
              <StyledText
                style={{ color: colors.typography.onyx, textAlign: 'center' }}
                variant="b2-m"
              >
                {`We didn’t forget what you like, we just got a few more options for you :)`}
              </StyledText>
            </Show>
          </View>
          <View
            style={{
              width: '100%',
            }}
          >
            <BaseButton
              icon={<PreferenceIcon color={colors.common.white} />}
              label="Set meme preference"
              size="lg"
              onPress={onClickSetPreference}
            />
          </View>
        </View>
      </Pressable>
    </View>
  );
};

export default MemePreferenceIntervention;
