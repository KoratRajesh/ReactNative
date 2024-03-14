import { Fragment, forwardRef, useCallback, useEffect, useMemo } from 'react';
import { View } from 'react-native';
import FastImage from 'react-native-fast-image';

import { ArrowIcon, Divider, Show, StyledText, TextButton } from '@components';
import { colors } from '@foundation';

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
      navigateToGuidelines,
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
            <Divider color={colors.dividerBlue} />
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
          <StyledText style={{ textAlign: 'center' }} variant="h3">
            {ugcPublishSectionSettings
              ? ugcPublishSectionSettings[scope]['header']
              : ''}
          </StyledText>
          <StyledText
            style={{ textAlign: 'center', color: colors.onyxBlue }}
            variant="b1-m"
          >
            {ugcPublishSectionSettings
              ? ugcPublishSectionSettings[scope]['title']
              : ''}
          </StyledText>
        </View>
        <View style={styles.switchWrapper}>{renderTiles}</View>
        <Show when={scope === 'global'}>
          <View style={{ alignSelf: 'center' }}>
            <TextButton
              icon={<ArrowIcon />}
              label="See how it works"
              onPress={navigateToGuidelines}
            />
          </View>
        </Show>
      </View>
    );
  }
);

export default MemePrivacySheet;
