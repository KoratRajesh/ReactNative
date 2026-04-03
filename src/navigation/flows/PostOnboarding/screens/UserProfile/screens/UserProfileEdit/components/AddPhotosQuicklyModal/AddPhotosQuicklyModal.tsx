import {
  BotIcon,
  PrimaryButton,
  QuestionmarkIcon,
  Show,
  StyledText,
} from '@components';
import FastImage from '@d11/react-native-fast-image';
import { colors, dimensions } from '@foundation';
import {
  useAiProfileVisibilityBits,
  useMemeSwipeEditProfileHandler,
  useUserDetailsQuery,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { useEffect, useMemo } from 'react';
import { Pressable, View } from 'react-native';
import styles from './styles';

const totalSlots = 6;
const AddPhotosQuicklyModal = ({ onPressAddPhotosQuickly, onClose }) => {
  const { data } = useUserDetailsQuery();
  const { modalIsOpen } = useMemeSwipeEditProfileHandler();

  const {
    isAiForProfileVisible,
    isAiTagOnPromptVisible,
    isAiTagOnPhotosVisible,
  } = useAiProfileVisibilityBits();
  const nudgePayload = {
    type: 'less_photo_nudge',
    is_ai_tag_visible: true,
    is_ai_for_profile_visible: isAiForProfileVisible,
    is_ai_tag_on_prompt_visible: isAiTagOnPromptVisible,
    is_ai_tag_on_photos_visible: isAiTagOnPhotosVisible,
  };
  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfileInterventionPrompt,
      eventName: 'Update Profile Nudge Appeared',
      properties: nudgePayload,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const onAddPhotosQuickly = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfileInterventionPrompt,
      eventName: 'Update Profile Nudge Clicked',
      properties: {
        action: 'add quickly',
        ...nudgePayload,
      },
    });
    onPressAddPhotosQuickly();
  };

  useEffect(() => {
    modalIsOpen();
  }, [modalIsOpen]);

  const showAiMode = true;

  const allPhotos = useMemo(() => {
    return data?.userMedia ?? [];
  }, [data?.userMedia]);
  const userPhotos = useMemo(() => {
    const photosWithPlaceholders = [
      ...allPhotos,
      ...Array(Math.max(0, totalSlots - allPhotos.length)).fill(null),
    ];

    return photosWithPlaceholders.map((photo, index) => {
      if (photo) {
        return (
          <FastImage
            key={photo?.photoUrl}
            source={{ uri: photo?.photoUrl }}
            style={[
              styles.avatar,
              {
                transform: [
                  { translateX: -index * dimensions[9] },
                  { rotate: `${index % 2 === 0 ? -8 : 8}deg` },
                ],
              },
            ]}
          />
        );
      } else {
        return (
          <View
            key={Math.random()}
            style={[
              styles.avatar,
              {
                backgroundColor: colors.divider.dividerWhiteDiv,
                transform: [
                  { translateX: -index * dimensions[9] },
                  { rotate: `${index % 2 === 0 ? -8 : 8}deg` },
                ],
                justifyContent: 'center',
                alignItems: 'center',
              },
            ]}
          >
            <QuestionmarkIcon size={34} />
          </View>
        );
      }
    });
  }, [allPhotos]);

  const subTitle =
    data?.gender === 'Male'
      ? 'Profiles with good quality photos attracts more matches'
      : 'Profiles with good quality photos attract top matches';
  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.backgroundWrapper} onPress={onClose} />
      <View style={styles.insideWrap}>
        <View style={styles.avatarRow}>{userPhotos}</View>
        <View style={{ gap: 12 }}>
          <StyledText style={styles.descriptionText} variant="h3">
            {`You only have ${allPhotos.length} photo${
              allPhotos.length > 1 ? 's' : ''
            }`}
          </StyledText>
          <StyledText style={styles.descriptionText}>{subTitle}</StyledText>
        </View>
        <View style={styles.updateButton}>
          <Show when={showAiMode}>
            <View style={styles.aiPickerWrap}>
              <StyledText style={styles.aiPickerTetx}>
                POWERED BY SCHMOOZE AI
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
              icon={<BotIcon color={colors.common.white} size={16} />}
              label="Add photos quickly"
              onPress={onAddPhotosQuickly}
            />
          </View>
        </View>
      </View>
    </View>
  );
};

export default AddPhotosQuicklyModal;
