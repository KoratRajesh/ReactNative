import { Fragment, forwardRef, useCallback, useEffect, useMemo } from 'react';
import { View } from 'react-native';
import FastImage from 'react-native-fast-image';

import { Divider, InfoIcon, Show, StyledText } from '@components';
import { colors, dimensions } from '@foundation';

import Tile from '../Tile';

import styles from './styles';
import { useFetchInitData } from '@hooks';
import { Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';

const MemePrivacySheet = forwardRef<View, Props>(
  ({ privacySettings, onChange, scope, toggleEnabled, id }, ref) => {
    const { data: ugcPublishSectionSettings } = useFetchInitData({
      select: (data) => data.allUgcRelatedConfigs.ugcPublishSectionSettings,
    });
    const { data: userAppConfig } = useFetchInitData({
      select: (data) => data.userAppConfig,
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
            <Divider color={colors._newColors.divider.dividerWhiteDiv} />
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
            variant="b1-m"
            style={{
              textAlign: 'center',
              color: colors._newColors.typography.onyx,
            }}
          >
            {ugcPublishSectionSettings
              ? ugcPublishSectionSettings[scope]['title']
              : ''}
          </StyledText>
        </View>
        <View style={styles.switchWrapper}>{renderTiles}</View>
        <Show when={scope === 'global'}>
          <View style={styles.bottomSheetTipWrapper}>
            <View style={{ transform: [{ scaleY: -1 }] }}>
              <InfoIcon
                color={colors._newColors.greenShades.gShadesGreen_3}
                size={dimensions[4]}
              />
            </View>
            <StyledText style={styles.tooltipText} variant="b2-m">
              {userAppConfig && !userAppConfig.ugcPrivateSheetTextAppeared
                ? `You can change these settings later`
                : `Changes to privacy settings will only affect future uploads`}
            </StyledText>
          </View>
        </Show>
      </View>
    );
  }
);

export default MemePrivacySheet;
