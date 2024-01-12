import { useCallback, useMemo, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import {
  BottomSheet,
  BottomSheetRef,
  Chip,
  Show,
  StyledText,
} from '@components';
import styles from './styles';
import MemePrivacySheet from '../MemePrivacySheet';
import { useFetchAllUgcTags } from '@hooks';

const MemeSourceSection = () => {
  const sheetRef = useRef<BottomSheetRef>(null);
  const { data: publishSources } = useFetchAllUgcTags({
    select: (data) => data.publishSources,
  });

  const seeds = useMemo(() => {
    if (!publishSources) return [];
    return publishSources.seeds;
  }, [publishSources]);

  const [privacySettings, setPrivacySettings] = useState<Set<number>>(
    new Set()
  );

  const onPressTag = useCallback(
    (id: number) => {
      const newPrivacySettings = new Set(privacySettings);
      if (newPrivacySettings.has(id)) {
        newPrivacySettings.delete(id);
      } else {
        newPrivacySettings.add(id);
      }
      setPrivacySettings(newPrivacySettings);
    },
    [privacySettings]
  );

  const renderTags = seeds.map((tag) => {
    const isSelected = privacySettings.has(tag.id);
    return (
      <View key={tag.id}>
        <Chip
          isSelected={isSelected ?? false}
          label={tag.name}
          onPress={() => onPressTag(tag.id)}
        />
      </View>
    );
  });
  return (
    <>
      <View style={styles.wrapper}>
        <View style={styles.headerWrapper}>
          <StyledText variant="h4">{publishSources?.header}</StyledText>
          <Show when={!!publishSources?.headerIconUrl}>
            <Pressable onPress={() => sheetRef.current?.present()}>
              <FastImage
                source={{ uri: publishSources?.headerIconUrl ?? '' }}
                style={styles.questionCircle}
              />
            </Pressable>
          </Show>
        </View>
        <View style={styles.tagsWrapper}>{renderTags}</View>
      </View>
      <BottomSheet
        ref={sheetRef}
        enablePanDownToClose={privacySettings.size > 0}
        pressBehaviour={privacySettings.size > 0 ? 'close' : 'none'}
      >
        <MemePrivacySheet
          privacySettings={privacySettings}
          setPrivacySettings={setPrivacySettings}
        />
      </BottomSheet>
    </>
  );
};

export default MemeSourceSection;
