import { useCallback, useMemo, useRef } from 'react';
import { Pressable, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';

import {
  BottomSheet,
  BottomSheetRef,
  Chip,
  Show,
  StyledText,
} from '@components';
import styles from './styles';
import {
  MemeTaggingData,
  TagMemeItemData,
  useFetchAllUgcTags,
  useMemeTaggingData,
  useFetchUgcProfile,
  useFetchInitData,
  useInitDataMutation,
} from '@hooks';
import { PublishSectionSeed } from '@api/v3/ugc/types';
import { QueryKeyGenerator } from '@utils';
import { queryClient } from '@providers';
import { useNavigation } from '@react-navigation/native';
import { MemeTaggingNavigationProp } from '../../types';
import MemePrivacySheet from '../MemePrivacySheet';
import Toast from 'react-native-toast-message';
import { colors } from '@foundation';
import { Props } from './types';

const MemeSourceSection = ({ isEditable }: Props) => {
  const privacySheetRef = useRef<BottomSheetRef>(null);
  const navigation = useNavigation<MemeTaggingNavigationProp>();
  const { data: publishSections } = useFetchAllUgcTags({
    select: (data) => data.publishSections,
  });
  const { data: userAppConfig } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });
  const { mutate: initMutate } = useInitDataMutation();
  const { data: currentMeme } = useMemeTaggingData({
    select: (data) => data.currentMeme,
  });
  const memePublishSections = currentMeme
    ? currentMeme.publishSections
    : new Set<number>();
  const { data: ugcProfile } = useFetchUgcProfile({});

  const onPressSeed = useCallback(
    (tag: number, calledFrom: 'bottom-sheet' | 'chip') => {
      if (!currentMeme) return;

      const mapCopy = new Set(currentMeme['publishSections']);

      if (mapCopy.has(tag)) {
        if (mapCopy.size === 1) {
          Toast.show({
            bottomOffset: 64,
            position: 'bottom',
            type: 'infoToast',
            props: {
              text1: `Select at least one to continue`,
              bgColor: colors.common.black,
            },
          });
        }
        mapCopy.delete(tag);
      } else {
        mapCopy.add(tag);
      }

      const updatedCurrentMeme: TagMemeItemData = {
        ...currentMeme,
        publishSections: mapCopy,
      };

      queryClient.setQueryData<MemeTaggingData>(
        QueryKeyGenerator.MemeTaggingData(),
        (previousData: MemeTaggingData) => {
          return {
            ...previousData,
            currentMeme: updatedCurrentMeme,
            ugcMemes: previousData.ugcMemes.set(
              updatedCurrentMeme.identifier,
              updatedCurrentMeme
            ),
          };
        }
      );

      const isUploadingFirstTime =
        ugcProfile?.ugcUser.defaultPublishSections.length === 0;
      if (
        isUploadingFirstTime &&
        calledFrom === 'chip' &&
        memePublishSections.size === 0
      ) {
        privacySheetRef.current?.present();
      }
    },
    [
      currentMeme,
      memePublishSections.size,
      ugcProfile?.ugcUser.defaultPublishSections.length,
    ]
  );
  const navigateToFtue = () => {
    navigation.navigate('UgcFTUE');
  };
  const openPrivacySheet = () => {
    privacySheetRef.current?.present();
  };

  const seeds = useMemo(() => {
    if (!publishSections) return [];
    return publishSections.seeds;
  }, [publishSections]);

  const selectedPreferences = useMemo(() => {
    if (!currentMeme) return new Map<number, PublishSectionSeed>();
    return currentMeme.publishSections;
  }, [currentMeme]);

  const renderTags = seeds.map((tag) => {
    const isSelected = selectedPreferences?.has(tag.id);
    return (
      <View key={tag.id}>
        <Chip
          icon={<FastImage source={{ uri: tag.iconUrl }} style={styles.icon} />}
          iconPosition="left"
          isSelected={isSelected ?? false}
          label={tag.label ?? ''}
          onPress={() => {
            if (isEditable) onPressSeed(tag.id, 'chip');
          }}
        />
      </View>
    );
  });

  const onSave = () => {
    privacySheetRef.current?.dismiss();
    if (userAppConfig && !userAppConfig.ugcPrivateSheetTextAppeared) {
      initMutate({ ugcPrivateSheetTextAppeared: true });
    }
  };
  return (
    <View style={styles.wrapper}>
      <View style={styles.headerWrapper}>
        <StyledText variant="h4">{publishSections?.header}</StyledText>
        <Show when={!!publishSections?.headerIconUrl}>
          <Pressable onPress={openPrivacySheet}>
            <FastImage
              source={{ uri: publishSections?.headerIconUrl ?? '' }}
              style={styles.questionCircle}
            />
          </Pressable>
        </Show>
      </View>
      <View style={styles.tagsWrapper}>{renderTags}</View>
      <BottomSheet
        ref={privacySheetRef}
        enablePanDownToClose={(memePublishSections?.size ?? 0) > 0}
        pressBehaviour={(memePublishSections?.size ?? 0) > 0 ? 'close' : 'none'}
        onDismiss={onSave}
      >
        <MemePrivacySheet
          showHowItWorks
          privacySettings={memePublishSections}
          scope="global"
          onChange={(id) => onPressSeed(id, 'bottom-sheet')}
          onSave={onSave}
          onTapHowItWorks={navigateToFtue}
        />
      </BottomSheet>
    </View>
  );
};

export default MemeSourceSection;
