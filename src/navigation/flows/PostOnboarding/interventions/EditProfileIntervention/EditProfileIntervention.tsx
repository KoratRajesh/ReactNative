import {
  BotIcon,
  EditIcon,
  HighlightedText,
  PrimaryButton,
  Show,
  StyledText,
} from '@components';
import FastImage from '@d11/react-native-fast-image';
import { colors } from '@foundation';
import { useAiProfileFeatureStatus, useUserDetailsQuery } from '@hooks';
import { LinearGradient } from 'expo-linear-gradient';
import { useMemo } from 'react';
import { Pressable, View } from 'react-native';
import { BasicEmptyDataTile } from '../../screens/UserProfile/screens/UserProfileEdit/components/BasicEmptyDataTile';
import styles from './styles';

const EditProfileIntervention = ({
  onClose,
  onClickEdit,
  onPressPickPrompt,
}) => {
  const { data } = useUserDetailsQuery();
  const { data: percentComplete = 10 } = useUserDetailsQuery({
    select: (data) => data.profileCompletionPercentage,
  });
  const percentCompleteLabel = `${percentComplete}%`;
  const totalPromts = (data?.bioPromptResponses ?? []).length;
  const allPhotos = useMemo(() => {
    return data?.userMedia ?? [];
  }, [data?.userMedia]);

  const { aiProfileAssistantAvailable } = useAiProfileFeatureStatus();
  const showNudge =
    totalPromts === 0 || (allPhotos.length < 4 && aiProfileAssistantAvailable);
  const showPhotosList = allPhotos.length < 4 && aiProfileAssistantAvailable;

  const result = useMemo(() => {
    if (data?.gender === 'Male') {
      return {
        title:
          'Complete your profile to rank higher and get seen first by potential matches',
        highlightedText: ['Complete your profile'],
      };
    } else {
      return {
        title:
          'Complete your profile to attract the people who match your vibe',
        highlightedText: ['Complete your profile'],
      };
    }
  }, [data?.gender]);

  const showAiMode = true;
  const addPromt = useMemo(() => {
    return (
      <View style={{ width: '100%' }}>
        <Show when={showAiMode}>
          <View style={styles.aiPickerWrap}>
            <LinearGradient
              colors={['#03253A', '#093B5D']}
              style={styles.gradientBg}
            />
            <View style={{ flexDirection: 'row', gap: 4 }}>
              <BotIcon color={colors.background.tidalGreen} size={12} />
              <StyledText style={styles.aiPickerTetx}>
                WRITE WITH SCHMOOZE AI
              </StyledText>
            </View>
          </View>
        </Show>
        <View style={{ marginTop: 24 }}>
          <BasicEmptyDataTile
            imageSource={require('@assets/images/common/moreAboutMe.webp')}
            title={'Pick a prompt & answer'}
            style={{
              borderWidth: 1.2,
              borderColor: colors.divider.dividerWhiteDiv,
            }}
            onPress={onPressPickPrompt}
          />
        </View>
      </View>
    );
  }, [onPressPickPrompt, showAiMode]);

  const userPhoto = useMemo(() => {
    return data && data.userMedia.length > 0 ? data.userMedia[0]?.photoUrl : '';
  }, [data]);

  if (showPhotosList)
    return (
      <View style={styles.wrapper}>
        <Pressable style={styles.outerWrapper} onPress={onClose} />
        <View style={styles.contentWrapper2}>
          <View style={styles.circleWrapper}>
            <View style={styles.image1}>
              <FastImage source={{ uri: userPhoto }} style={styles.image} />
            </View>
            <View style={[styles.tagWrapper, { width: 44 }]}>
              <StyledText style={styles.progressText}>
                {percentCompleteLabel}
              </StyledText>
            </View>
          </View>
          {/* <View style={{ height: 246, width: '100%' }}>
            <FastImage
              resizeMode="cover"
              source={{ uri: userPhoto }}
              style={styles.profileImage}
            />
            <LinearGradient
              colors={['#00000000', '#00000000', '#000000AB']}
              locations={[0.75, 0.88, 1]}
              style={styles.gradientBg}
            />
            <View style={styles.complitionInfo}>
               {/*<BlurView intensity={50} style={styles.bgWrap} tint="light" />/}
              <LinearGradient
                colors={['#F5FFD6', '#B5DDF7']}
                style={[styles.gradientBg, { opacity: 0.5 }]}
              />
              <StyledText style={styles.complitionInfoText}>
                {`${percentCompleteLabel} completed`}
              </StyledText>
            </View>
          </View> */}
          <View style={styles.descriptionInfo}>
            <HighlightedText
              color={colors.primary.blueShadesBlue_4}
              colorVariant="h4"
              coloredWords={result.highlightedText}
              normalColor={colors.typography.vampireBlack}
              style={styles.descriptionText}
              text={result.title}
              variant="h4"
            />
            <PrimaryButton
              icon={<EditIcon color={colors.common.white} strokeWidth={1.2} />}
              label="Edit profile"
              onPress={onClickEdit}
            />
          </View>
        </View>
      </View>
    );

  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.outerWrapper} onPress={onClose} />
      <View style={styles.contentWrapper}>
        <View style={styles.imageTile}>
          <View style={styles.circleWrapper}>
            <View style={styles.imageWrapper}>
              <FastImage source={{ uri: userPhoto }} style={styles.image} />
            </View>
            <View style={styles.tagWrapper}>
              <StyledText style={styles.progressText} variant="b2-b">
                {percentCompleteLabel}
              </StyledText>
            </View>
          </View>
        </View>
        <StyledText style={styles.descriptionText} variant="h3">
          {result.title}
        </StyledText>
        <Show when={totalPromts < 1}>{addPromt}</Show>
        <Show
          when={showNudge}
          fallback={
            <View style={{ width: '100%' }}>
              <Show when={showAiMode}>
                <View style={styles.aiPickerWrap}>
                  <StyledText style={styles.improveWithAI}>
                    IMPROVE WITH SCHMOOZE AI
                  </StyledText>
                </View>
              </Show>
              <View
                style={{
                  marginTop: showAiMode ? 22 : 0,
                  paddingTop: showAiMode ? 2 : 0,
                }}
              >
                <PrimaryButton
                  label="Update profile"
                  icon={
                    <EditIcon color={colors.common.white} strokeWidth={1.2} />
                  }
                  onPress={onClickEdit}
                />
              </View>
            </View>
          }
        >
          <Pressable style={styles.button} onPress={onClickEdit}>
            <EditIcon color={colors.primary.yaleBlue} size={16} />
            <StyledText style={{ color: colors.primary.yaleBlue }} variant="h4">
              Update profile
            </StyledText>
          </Pressable>
        </Show>
      </View>
    </View>
  );
};

export default EditProfileIntervention;
