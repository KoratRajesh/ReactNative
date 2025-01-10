import { Pressable, View } from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';

import {
  ArrowIcon,
  Divider,
  HighlightedText,
  IconButton,
  PlusIcon,
  Show,
  StyledText,
} from '@components';
import { colors } from '@foundation';
import { useUserDetailsQuery } from '@hooks';
import styles from './styles';
import { HeaderProps, ProfileCompletionInfo } from './types';
import { useMemo } from 'react';
import { VerificationState } from '@api/v2/users/profiles/types';
import FastImage from 'react-native-fast-image';
import { HeaderProfileButton } from '@navigation/flows/PostOnboarding/screens/Home/components';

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

      if (!datingIntentions?.length) {
        addProfileField('Dating goal', 'ADD', 'DatingGoal');
      }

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
          'Binge list',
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

  const assetMapping = {
    'Upload photos': require('@assets/images/common/gallery.webp'),
    'Verify photo': require('@assets/images/common/verified.webp'),
    'About you': require('@assets/images/common/bio.webp'),
    'Add work / college': require('@assets/images/common/school.webp'),
    Hometown: require('@images/user-profile-edit-screen/hometown.webp'),
    'Dating goal': require('@images/user-profile-edit-screen/dating-intention.webp'),
    Languages: require('@images/user-profile-edit-screen/language.webp'),
    'More about me': require('@assets/images/common/moreAboutMe.webp'),
    'Binge list': require('@assets/images/common/tvseries.webp'),
    Playlist: require('@assets/images/common/artist.webp'),
  };

  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.bgWrapper} onPress={onDismiss} />
      <View style={styles.innerWrapper}>
        <Header
          gender={profile?.gender ?? 'Male'}
          showButton={!!profile?.userMedia}
        />
        <ScrollView bounces={false}>
          {profileFields.map((item, index) => {
            return (
              <Pressable
                key={item.title}
                onPress={() => onPressField(item.name)}
              >
                <View style={styles.rowWrapper}>
                  <FastImage
                    resizeMode="contain"
                    source={assetMapping[item.title]}
                    style={styles.leadingIcon}
                  />
                  <View style={styles.infoWrapper}>
                    <StyledText
                      style={{ color: colors.typography.vampireBlack }}
                    >
                      {item.title}
                    </StyledText>
                    <Show when={!!item.info}>
                      <StyledText
                        variant="b2"
                        style={{
                          color: colors.typography.onyx,
                        }}
                      >
                        {item.info}
                      </StyledText>
                    </Show>
                  </View>
                  <View style={{ flex: 1 }} />
                  <IconButton
                    size="md"
                    icon={
                      item.type === 'ADD' ? (
                        <PlusIcon color={colors.common.white} size={12} />
                      ) : (
                        <ArrowIcon color={colors.common.white} size={12} />
                      )
                    }
                    onPress={() => onPressField(item.name)}
                  />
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
const Header = ({ showButton, gender }: HeaderProps) => {
  const copies = {
    Male: {
      message: `Complete your profile and get more likes than ususal`,
      highlightedWords: ['get more likes than ususal'],
    },
    Female: {
      message: `Complete your profile so the perfect match doesn’t slip away`,
      highlightedWords: ['perfect match doesn’t slip away'],
    },
    'Non-Binary': {
      message: `Complete your profile so the perfect match doesn’t slip away`,
      highlightedWords: ['perfect match doesn’t slip away'],
    },
  };
  return (
    <View style={styles.headerWrapper}>
      <Show when={showButton}>
        <HeaderProfileButton />
      </Show>
      <HighlightedText
        color={colors.primary.blueShadesBlue_4}
        colorVariant="b2-m"
        coloredWords={copies[gender].highlightedWords}
        style={styles.titleText}
        text={copies[gender].message}
        variant="b2-m"
      />
    </View>
  );
};
