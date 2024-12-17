import { Pressable, View } from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';

import { ArrowIcon, Divider, Show, StyledText } from '@components';
import { colors } from '@foundation';
import { useUserDetailsQuery } from '@hooks';
import { HeaderProfileButton } from '@navigation/flows/PostOnboarding/screens/Home/components';

import styles from './styles';
import { ProfileCompletionInfo } from './types';
import { useMemo } from 'react';
import { VerificationState } from '@api/v2/users/profiles/types';

const CompleteProfileModal = ({ onDismiss, onPressField }) => {
  const { data: profile } = useUserDetailsQuery();

  const profileFields = useMemo(() => {
    const fields: ProfileCompletionInfo[] = [];

    const addProfileField = (
      title: string,
      type: 'ADD' | 'VERIFY',
      name: string,
      info = ''
    ) => {
      fields.push({ title, type, name, info });
    };

    if (profile) {
      const {
        userMedia,
        verificationState,
        work,
        school,
        hometown,
        datingIntentions,
        languages,
        bioPromptResponses,
        watchlist,
        artists,
      } = profile;

      if (userMedia && userMedia.length < 4) {
        addProfileField(
          'Upload photos',
          'ADD',
          'Gallery',
          `${userMedia.length} of 4`
        );
      }
      const verificationStates: VerificationState[] = [
        'VERIFIED',
        'UNDER_REVIEW',
        'UNDER_REVIEW__FACE_NOT_MATCH',
        'UNDER_REVIEW__POSE_NOT_MATCH',
      ];

      if (!verificationStates.includes(verificationState)) {
        addProfileField('Verify photo', 'VERIFY', 'Verification');
      }

      if (!(work?.length || school?.length)) {
        addProfileField('Add work / college', 'ADD', 'Work/College');
      }

      if (!hometown?.length) {
        addProfileField('Hometown', 'ADD', 'Hometown');
      }

      if (!datingIntentions?.length) {
        addProfileField('Dating goal', 'ADD', 'DatingGoal');
      }

      if (!languages?.length) {
        addProfileField('Languages', 'ADD', 'Languages', `0 of 1`);
      }

      if (bioPromptResponses?.length < 2) {
        addProfileField(
          'About you',
          'ADD',
          'Prompts',
          `${bioPromptResponses?.length ?? 0} of 2 written prompts`
        );
      }

      const extraFields = [
        profile.datingIntentions,
        profile.religiousBelief,
        profile.height,
        profile.drinkingHabit,
        profile.smokingHabit,
      ];
      const filledFields = extraFields.filter(
        (field) => field && field.length > 0
      );

      if (filledFields.length < 2) {
        addProfileField(
          'More about me',
          'ADD',
          'More',
          `0 of ${2 - filledFields.length}`
        );
      }

      if ((watchlist?.length ?? 0) < 3) {
        addProfileField(
          'Bingelist',
          'ADD',
          'Bingelist',
          `${watchlist?.length ?? 0} of 3`
        );
      }

      if ((artists?.length ?? 0) < 3) {
        addProfileField(
          'Playlist',
          'ADD',
          'Playlist',
          `${artists?.length ?? 0} of 3`
        );
      }
    }

    return fields;
  }, [profile]);

  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.bgWrapper} onPress={onDismiss} />
      <View style={styles.innerWrapper}>
        <Header showButton={!!profile?.userMedia} />
        <ScrollView bounces={false}>
          {profileFields.map((item, index) => {
            return (
              <Pressable
                key={item.title}
                onPress={() => onPressField(item.name)}
              >
                <View style={styles.rowWrapper}>
                  <View style={styles.infoWrapper}>
                    <StyledText>{item.title}</StyledText>
                    <Show when={!!item.info}>
                      <StyledText
                        variant="b2-m"
                        style={{
                          color: colors.typography.tDisabled,
                        }}
                      >
                        {item.info}
                      </StyledText>
                    </Show>
                  </View>
                  <View style={{ flex: 1 }} />
                  <View style={styles.iconWrapper}>
                    <StyledText style={{ color: colors.primary.yaleBlue }}>
                      {item.type === 'ADD' ? 'Add' : 'Verify'}
                    </StyledText>
                    <ArrowIcon color={colors.primary.yaleBlue} size={12} />
                  </View>
                </View>
                <Show when={index !== profileFields.length - 1}>
                  <Divider color={colors.divider.dividerWhiteDiv} />
                </Show>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
    </View>
  );
};

export default CompleteProfileModal;

// eslint-disable-next-line react/boolean-prop-naming
const Header = ({ showButton }: { showButton: boolean }) => {
  return (
    <View style={styles.headerWrapper}>
      <Show when={showButton}>
        <HeaderProfileButton />
      </Show>
      <StyledText>Complete your profile 💯</StyledText>
    </View>
  );
};
