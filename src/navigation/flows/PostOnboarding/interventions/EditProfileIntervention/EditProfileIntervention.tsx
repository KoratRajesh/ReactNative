import {
  BotIcon,
  EditIcon,
  PlusIcon,
  PrimaryButton,
  Show,
  StyledText,
  TopNavIconButton,
} from '@components';
import FastImage from '@d11/react-native-fast-image';
import { borderRadii, colors, dimensions } from '@foundation';
import { useAiProfileFeatureStatus, useUserDetailsQuery } from '@hooks';
import { LinearGradient } from 'expo-linear-gradient';
import { useMemo } from 'react';
import { Pressable, View } from 'react-native';
import { BasicEmptyDataTile } from '../../screens/UserProfile/screens/UserProfileEdit/components/BasicEmptyDataTile';
import styles from './styles';

const EditProfileIntervention = ({
  onClose,
  onClickEdit,
  onAddQuickly,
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
          'Complete your profile to rank higher and get seen first by potential matches.',
        highlightedText: [],
      };
    } else {
      return {
        title:
          'Complete your profile to attract the people who match your vibe.',
        highlightedText: [],
      };
    }
  }, [data?.gender]);

  const onPressAddImage = () => {
    onAddQuickly();
  };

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

  const userPhotos = useMemo(() => {
    const photoItems = allPhotos.map((photo, index) => (
      <FastImage
        key={photo.photoUrl}
        source={{ uri: photo.photoUrl }}
        style={[
          styles.avatar,
          {
            transform: [{ translateX: -index * dimensions[14] }],
          },
        ]}
      />
    ));
    photoItems.push(
      <View
        key="add-photo"
        style={[
          styles.avatar,
          {
            transform: [{ translateX: -allPhotos.length * dimensions[14] }],
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: borderRadii.lg,
            overflow: 'hidden',
            padding: 4,
            gap: 8,
          },
        ]}
      >
        <LinearGradient
          colors={['#093B5D', '#03253A']}
          style={styles.gradientBg}
        />
        <BotIcon color={colors.background.tidalGreen} size={20} />
        <StyledText
          style={{ color: colors.background.tidalGreen }}
          variant="c1-m"
        >
          ADD QUICKLY
        </StyledText>
        <TopNavIconButton
          showShadow
          withBackground
          icon={<PlusIcon color={colors.primary.yaleBlue} size={12} />}
          size="sm"
          onPress={onAddQuickly}
        />
      </View>
    );

    return photoItems;
  }, [allPhotos, onAddQuickly]);
  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.outerWrapper} onPress={onClose} />
      <View style={styles.contentWrapper}>
        <View style={styles.imageTile}>
          <View style={styles.circleWrapper}>
            <View style={styles.imageWrapper}>
              <FastImage
                style={styles.image}
                source={{
                  uri:
                    (data && data.userMedia.length > 0
                      ? data.userMedia[0]?.photoUrl
                      : '') ?? '',
                }}
              />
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
        <Show
          fallback={<Show when={totalPromts < 1}>{addPromt}</Show>}
          when={showPhotosList}
        >
          <Pressable
            style={[
              styles.avatarRow,
              { width: 96 + (allPhotos.length + 1) * 30 },
            ]}
            onPress={onPressAddImage}
          >
            {userPhotos}
          </Pressable>
        </Show>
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
