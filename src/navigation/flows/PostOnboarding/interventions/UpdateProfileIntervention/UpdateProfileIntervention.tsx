import {
  BotIcon,
  CircularTimer,
  EditIcon,
  PrimaryButton,
  Show,
  StyledText,
} from '@components';
import FastImage from '@d11/react-native-fast-image';
import { useMemeSwipeEditProfileHandler, useUserDetailsQuery } from '@hooks';
import { ProfileProgressRing } from '../../screens/UserProfile/screens/UserProfileOverview/components/Avatar';
import { Pressable, View } from 'react-native';
import styles from './styles';
import { useEffect, useState } from 'react';
import { colors } from '@foundation';

const UpdateProfileIntervention = ({ onClose, onClickEdit }) => {
  const [isCloseEnable, setIsCloseEnable] = useState(false);
  const { data } = useUserDetailsQuery();
  const percentCompleteLabel = `${
    data?.profileCompletionPercentage ?? 10
  }% completed`;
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

  const showAiMode = true;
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
              <ProfileProgressRing />
              <FastImage
                style={styles.image}
                source={{
                  uri: data?.userMedia?.at(0)?.photoUrl ?? '',
                }}
              />
            </View>
            <View style={styles.tagWrapper}>
              <StyledText style={styles.progressText} variant="b2-m">
                {percentCompleteLabel}
              </StyledText>
            </View>
          </View>
        </View>
        <View style={styles.updateButton}>
          <Show when={showAiMode}>
            <View style={styles.aiPickerWrap}>
              <View
                style={{
                  flexDirection: 'row',
                  gap: 4,
                }}
              >
                <BotIcon color={colors.background.tidalGreen} size={12} />
                <StyledText style={styles.aiPickerTetx}>
                  IMPROVE WITH AI
                </StyledText>
              </View>
            </View>
          </Show>
          <View
            style={{
              marginTop: showAiMode ? 22 : 0,
              paddingTop: showAiMode ? 2 : 0,
            }}
          >
            <PrimaryButton
              icon={<EditIcon color={colors.common.white} />}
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
