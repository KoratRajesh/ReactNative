import {
  CircularTimer,
  EditIcon,
  PrimaryButton,
  Show,
  StyledText,
} from '@components';
import FastImage from '@d11/react-native-fast-image';
import {
  useAiProfileFeatureStatus,
  useMemeSwipeEditProfileHandler,
  useUserDetailsQuery,
} from '@hooks';
import { Pressable, View } from 'react-native';
import styles from './styles';
import { useEffect, useMemo, useState } from 'react';
import { colors } from '@foundation';

const UpdateProfileIntervention = ({ onClose, onClickEdit }) => {
  const [isCloseEnable, setIsCloseEnable] = useState(false);
  const { data } = useUserDetailsQuery();
  const percentCompleteLabel = `${data?.profileCompletionPercentage ?? 10}%`;
  const { modalIsOpen } = useMemeSwipeEditProfileHandler();

  useEffect(() => {
    modalIsOpen();
  }, [modalIsOpen]);

  const onTapOutside = () => {
    if (isCloseEnable) onClose();
  };
  const onTimeout = () => {
    setIsCloseEnable(true);
  };

  const totalPromts = (data?.bioPromptResponses ?? []).length;
  const allPhotos = useMemo(() => {
    return data?.userMedia ?? [];
  }, [data?.userMedia]);
  const { aiProfileAssistantAvailable } = useAiProfileFeatureStatus();
  const showAiMode =
    totalPromts === 0 || (allPhotos.length < 4 && aiProfileAssistantAvailable);

  return (
    <Pressable style={styles.outerWrapper} onPress={onTapOutside}>
      <View style={styles.contentWrapper}>
        <View>
          <FastImage
            resizeMode="cover"
            source={require('@images/common/wait-a-minute.webp')}
            style={styles.topImageWrapper}
          />
          <View style={styles.timerWrapper}>
            <CircularTimer
              seconds={5}
              onClose={onClose}
              onTimeout={onTimeout}
            />
          </View>
          <View style={styles.waitaMinuteTextWrap}>
            <StyledText style={styles.waitaMinuteText} variant="b2-m">
              waitt a minute
            </StyledText>
          </View>
        </View>
        <StyledText style={styles.descriptionText} variant="b-ultra">
          You are getting views, but your profile isn’t 100% ready yet
        </StyledText>
        <View style={styles.imageTile}>
          <View style={styles.circleWrapper}>
            <View style={styles.imageWrapper}>
              <FastImage
                style={styles.image}
                source={{
                  uri: data?.userMedia?.at(0)?.photoUrl ?? '',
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
        <View style={styles.updateButton}>
          <Show when={showAiMode}>
            <View style={styles.aiPickerWrap}>
              <StyledText style={styles.aiPickerTetx}>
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
              icon={<EditIcon color={colors.common.white} strokeWidth={1.2} />}
              label="Update profile"
              size="lg"
              onPress={onClickEdit}
            />
          </View>
        </View>
      </View>
    </Pressable>
  );
};

export default UpdateProfileIntervention;
