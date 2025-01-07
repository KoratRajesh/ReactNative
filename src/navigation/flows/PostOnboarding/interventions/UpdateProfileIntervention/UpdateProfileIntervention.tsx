import { BaseButton, CircularTimer, EditIcon, StyledText } from '@components';
import FastImage from 'react-native-fast-image';
import { useMemeSwipeEditProfileHandler, useUserDetailsQuery } from '@hooks';
import { ProfileProgressRing } from '../../screens/UserProfile/screens/UserProfileOverview/components/Avatar';
import { Pressable, View } from 'react-native';
import styles from './styles';
import { useEffect, useState } from 'react';

const UpdateProfileIntervention = ({ onClose, onClickEdit }) => {
  const [isCloseEnable, setIsCloseEnable] = useState(false);
  const { data } = useUserDetailsQuery();
  const { data: percentComplete = 10 } = useUserDetailsQuery({
    select: (data) => data.profileCompletionPercentage,
  });
  const percentCompleteLabel = `${percentComplete}% completed`;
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
                  uri:
                    (data && data.userMedia.length > 0
                      ? data.userMedia[0].photoUrl
                      : '') ?? '',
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
          <BaseButton
            icon={<EditIcon />}
            label="Update profile"
            size="lg"
            onPress={onClickEdit}
          />
        </View>
      </View>
    </Pressable>
  );
};

export default UpdateProfileIntervention;
