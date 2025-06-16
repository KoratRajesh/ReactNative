import { Fragment, forwardRef, useCallback, useEffect, useMemo } from 'react';
import { Pressable, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';

import {
  BaseButton,
  Divider,
  ForwardIcon,
  Show,
  StyledText,
} from '@components';
import { colors, dimensions } from '@foundation';

import Tile from '../Tile';

import styles from './styles';
import { useFetchInitData } from '@hooks';
import { Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';

const MemePrivacySheet = forwardRef<View, Props>(
  (
    {
      privacySettings,
      onChange,
      scope,
      toggleEnabled,
      id,
      showHowItWorks = false,
      onTapHowItWorks,
      onSave,
    },
    ref
  ) => {
    const { data: ugcPublishSectionSettings } = useFetchInitData({
      select: (data) => data.allUgcRelatedConfigs.ugcPublishSectionSettings,
    });
    const onPressTag = useCallback(
      (tagId: number) => {
        onChange(tagId);
        AnalyticsManager.logEvent({
          eventName: tagId === 1 ? 'Show on Profile' : 'Post to memeverse',
          eventType: EventEnum.UGCPrivacySheet,
          properties: {
            scope,
            memeId: id,
          },
        });
      },
      [id, onChange, scope]
    );

    const optionsToRender = useMemo(() => {
      if (!ugcPublishSectionSettings) return [];
      return ugcPublishSectionSettings[scope]['publishSections'];
    }, [scope, ugcPublishSectionSettings]);

    const renderTiles = optionsToRender.map((tag, index) => {
      const isSelected = privacySettings.has(tag.id);

      return (
        <Fragment key={tag.id}>
          <Tile
            description={tag.description}
            isEnabled={isSelected ?? false}
            scope={scope}
            title={tag.title}
            toggleEnabled={toggleEnabled}
            icon={
              <FastImage
                source={{ uri: tag.iconUrl }}
                style={styles.bottomSheetTileIcon}
              />
            }
            onChange={async () => onPressTag(tag.id)}
          />
          <Show when={index !== optionsToRender.length - 1}>
            <Divider color={colors.divider.dividerWhiteDiv} />
          </Show>
        </Fragment>
      );
    });

    useEffect(() => {
      AnalyticsManager.logEvent({
        eventName: 'Appeared',
        eventType: EventEnum.UGCPrivacySheet,
        properties: {
          scope,
        },
      });
    }, [scope]);

    return (
      <View ref={ref} style={styles.bottomSheetWrapper}>
        <FastImage
          source={require('@images/UGCFlow/privacy-eye.webp')}
          style={styles.bottomSheetPrivacyLogo}
        />
        <View style={styles.bottomSheetTextWrapper}>
          <StyledText style={styles.headerTitle} variant="h3">
            {ugcPublishSectionSettings
              ? ugcPublishSectionSettings[scope]['header']
              : ''}
          </StyledText>
          <StyledText style={styles.headerSubtitle} variant="b1-m">
            {ugcPublishSectionSettings
              ? ugcPublishSectionSettings[scope]['title']
              : ''}
          </StyledText>
        </View>
        <View style={styles.switchWrapper}>{renderTiles}</View>
        <Show when={showHowItWorks}>
          <View style={styles.bottomInfoWrap}>
            <BaseButton label="Save" size="lg" onPress={onSave} />
            <Pressable style={styles.howWorksWrap} onPress={onTapHowItWorks}>
              <StyledText style={styles.howWorksText}>
                See how it works
              </StyledText>
              <ForwardIcon
                color={colors.primary.yaleBlue}
                size={dimensions[4]}
              />
            </Pressable>
          </View>
        </Show>
      </View>
    );
  }
);

export default MemePrivacySheet;
