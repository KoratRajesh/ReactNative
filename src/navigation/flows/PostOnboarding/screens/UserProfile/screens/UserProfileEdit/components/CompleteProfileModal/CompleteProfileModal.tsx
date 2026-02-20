import {
  ArrowIcon,
  BotIcon,
  Divider,
  HighlightedText,
  IconButton,
  PlusIcon,
  PrimaryButton,
  Show,
  StyledText,
} from '@components';
import {
  HeaderProps,
  ProfileCompletionInfo,
  ProfileCompletionInfoKey,
} from './types';
import { Pressable, View } from 'react-native';
import { useAiProfileFeatureStatus, useUserDetailsQuery } from '@hooks';

import FastImage from '@d11/react-native-fast-image';
import { HeaderProfileButton } from '@navigation/flows/PostOnboarding/screens/Home/components';
import { LinearGradient } from 'expo-linear-gradient';
import { ScrollView } from 'react-native-gesture-handler';
import { VerificationState } from '@api/v2/users/profiles/types';
import { colors } from '@foundation';
import styles from './styles';
import { useMemo } from 'react';

const assetMapping = {
  'Upload photos': require('@assets/images/common/gallery.webp'),
  'Verify photo': require('@assets/images/common/verified.webp'),
  'About you': require('@assets/images/common/bio.webp'),
  'Add bio': require('@assets/images/common/pronouns.webp'),
  'Add work / college': require('@assets/images/common/school.webp'),
  Hometown: require('@images/user-profile-edit-screen/hometown.webp'),
  'Dating goal': require('@images/user-profile-edit-screen/dating-intention.webp'),
  Languages: require('@images/user-profile-edit-screen/language.webp'),
  'More about me': require('@assets/images/common/moreAboutMe.webp'),
  'Binge list': require('@assets/images/common/tvseries.webp'),
  Playlist: require('@assets/images/common/artist.webp'),
};

const CompleteProfileModal = ({ onDismiss, onPressField }) => {
  const { data: profile } = useUserDetailsQuery();

  const profileFields = useMemo(() => {
    const fields: ProfileCompletionInfo[] = [];

    const addProfileField = (
      fieldKey: ProfileCompletionInfoKey,
      title: string,
      type: 'ADD' | 'VERIFY',
      name: string,
      info = '',
      showUpdated = false
    ) => {
      fields.push({ fieldKey, title, type, name, info, showUpdated });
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
        userBio,
        watchlist,
        artists,
      } = profile;

      if (!datingIntentions?.length) {
        addProfileField('dating_goal', 'Dating goal', 'ADD', 'DatingGoal');
      }

      if (userMedia && userMedia.length < 4) {
        addProfileField(
          'upload_photos',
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
        addProfileField(
          'verify_photo',
          'Verify photo',
          'VERIFY',
          'Verification'
        );
      }

      const extraFields = [
        profile.datingIntentions,
        profile.religiousBelief,
        profile.height,
        profile.drinkingHabit,
        profile.smokingHabit,
      ];
      const isEmptyReligious = profile.religiousBelief ? false : true;
      const filledFields = extraFields.filter(
        (field) => field && field.length > 0
      );
      if (filledFields.length < 2) {
        addProfileField(
          'more_about_you',
          'More about me',
          'ADD',
          'More',
          `0 of ${2 - filledFields.length}`,
          isEmptyReligious
        );
      }

      if (!(work?.length || school?.length)) {
        addProfileField(
          'work_college',
          'Add work / college',
          'ADD',
          'Work/College'
        );
      }

      if (!hometown?.length) {
        addProfileField('hometown', 'Hometown', 'ADD', 'Hometown');
      }

      if (!languages?.length) {
        addProfileField('languages', 'Languages', 'ADD', 'Languages', `0 of 1`);
      }

      if (!userBio) {
        addProfileField('bio', 'Add bio', 'ADD', 'Bio');
      }

      if (bioPromptResponses?.length < 2) {
        addProfileField(
          'about_you',
          'About you',
          'ADD',
          'Prompts',
          `${bioPromptResponses?.length ?? 0} of 2 written prompts`
        );
      }

      if ((watchlist?.length ?? 0) < 3) {
        addProfileField(
          'bingelist',
          'Binge list',
          'ADD',
          'Bingelist',
          `${watchlist?.length ?? 0} of 3`
        );
      }

      if ((artists?.length ?? 0) < 3) {
        addProfileField(
          'playlist',
          'Playlist',
          'ADD',
          'Playlist',
          `${artists?.length ?? 0} of 3`
        );
      }
    }

    return fields;
  }, [profile]);
  const { aiProfileAssistantAvailable } = useAiProfileFeatureStatus();
  const list = aiProfileAssistantAvailable
    ? ['upload_photos', 'bio', 'about_you']
    : ['bio', 'about_you'];

  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.bgWrapper} onPress={onDismiss} />
      <View style={styles.innerWrapper}>
        <Header
          gender={profile?.gender ?? 'Male'}
          showButton={!!profile?.userMedia}
        />
        <ScrollView bounces={false}>
          {(() => {
            const aiImproveFields = profileFields.filter((item) =>
              list.includes(item.fieldKey)
            );
            const otherFields = profileFields.filter(
              (item) => !list.includes(item.fieldKey)
            );
            return (
              <>
                {/* AI Improvement section only if any of those fields exist */}
                <Show when={aiImproveFields.length > 0}>
                  <ImproveWithSchmoozeAi
                    fields={aiImproveFields}
                    onPressField={onPressField}
                  />
                </Show>
                {/* Rest of the profile completion fields */}
                {otherFields.map((item, index) => (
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
                        <View style={styles.infoInsideWrap}>
                          <StyledText style={styles.infoText}>
                            {item.title}
                          </StyledText>
                          {item.showUpdated ? (
                            <View style={styles.updatedWrap}>
                              <StyledText style={styles.updated} variant="c1-m">
                                Updated
                              </StyledText>
                            </View>
                          ) : null}
                        </View>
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
                    <Show when={index !== otherFields.length - 1}>
                      <Divider color={colors.divider.dividerWhiteDiv} />
                    </Show>
                  </Pressable>
                ))}
              </>
            );
          })()}
        </ScrollView>
      </View>
    </View>
  );
};

const ImproveWithSchmoozeAi = ({ fields, onPressField }) => {
  return (
    <View style={styles.improveWithAiWrap}>
      <View style={styles.improveWithAiTopView}>
        <LinearGradient colors={['#03253A', '#093B5D']} style={styles.bgWrap} />
        <StyledText style={styles.improveWithaiTetx} variant="b2">
          IMPROVE WITH SCHMOOZE AI
        </StyledText>
      </View>
      <View style={styles.improveWithAiListWrap}>
        <LinearGradient
          colors={['#E5EEC8', '#C7DC84']}
          style={styles.gradientBg}
        />
        <View style={styles.improveWithAiList}>
          {fields.map((item, index) => (
            <Pressable
              key={item.fieldKey}
              onPress={() => onPressField(item.name)}
            >
              <View style={styles.rowWrapper}>
                <FastImage
                  resizeMode="contain"
                  source={assetMapping[item.title]}
                  style={styles.leadingIcon}
                />
                <View style={styles.infoWrapper}>
                  <StyledText style={{ color: colors.typography.vampireBlack }}>
                    {item.title}
                  </StyledText>
                  <Show when={!!item.info}>
                    <StyledText
                      style={{ color: colors.typography.onyx }}
                      variant="b2"
                    >
                      {item.info}
                    </StyledText>
                  </Show>
                </View>
                <PrimaryButton
                  borderWidth={0}
                  icon={<BotIcon size={13} />}
                  label={'Add'}
                  size="sm"
                  style={{ paddingHorizontal: 6 }}
                  onPress={() => onPressField(item.name)}
                />
              </View>
              <Show when={index !== fields.length - 1}>
                <Divider color={colors.divider.dividerGreenDiv} />
              </Show>
            </Pressable>
          ))}
        </View>
      </View>
    </View>
  );
};

export default CompleteProfileModal;

const Header = ({ showButton, gender }: HeaderProps) => {
  const { data } = useUserDetailsQuery();
  const hasPhoto =
    (data?.userMedia.filter(
      (media) => media.humanFaceReviewState !== 'PLACEHOLDER'
    ).length ?? 0) > 0;
  const copies = {
    Male: {
      message: hasPhoto
        ? `Complete your profile and get more likes than usual`
        : `Complete your profile to start being visible to others`,
      highlightedWords: ['get more likes than usual'],
    },
    Female: {
      message: hasPhoto
        ? `Complete your profile so the perfect match doesn’t slip away`
        : `Complete your profile to start being visible to others`,
      highlightedWords: ['perfect match doesn’t slip away'],
    },
    'Non-Binary': {
      message: hasPhoto
        ? `Complete your profile so the perfect match doesn’t slip away`
        : `Complete your profile to start being visible to others`,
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
