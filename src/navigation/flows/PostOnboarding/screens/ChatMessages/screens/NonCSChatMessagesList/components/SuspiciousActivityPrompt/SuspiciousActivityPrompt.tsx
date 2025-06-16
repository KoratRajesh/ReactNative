import { BaseButton, ReportIcon, StyledText } from '@components';

import { colors, dimensions } from '@foundation';
import { AnalyticsManager, EventEnum } from '@managers';
import FastImage from '@d11/react-native-fast-image';
import { useEffect } from 'react';
import { Pressable, View } from 'react-native';
import { useAppAssets } from '@hooks';

const SuspiciousActivityPrompt = ({ onClickIgnore, onClickReport }) => {
  const { data: assets } = useAppAssets({
    select: (data) => ({
      catfish: data.gifs.catfish,
      flyingDodge: data.other.flyingDodge,
    }),
  });

  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.CatfishAlertPopup,
      eventName: 'Appeared',
    });
  }, []);
  return (
    <View
      style={{
        paddingVertical: dimensions[2],
        backgroundColor: colors.common.white,
        borderRadius: 8,
        gap: dimensions[3],
        marginHorizontal: dimensions[5],
      }}
    >
      <View
        style={{
          backgroundColor: colors.monoVariants.chillGrey_1,
          height: 25,
          flexDirection: 'row',
          marginHorizontal: dimensions[3],
          borderRadius: 4,
          alignItems: 'center',
          gap: dimensions[2],
        }}
      >
        <FastImage
          source={{
            uri: assets?.flyingDodge,
          }}
          style={{
            height: 25,
            width: 25,
          }}
        />
        <StyledText variant="b2-m">From Schmooze Security</StyledText>
      </View>
      <View
        style={{
          flexDirection: 'row',
          width: '100%',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingHorizontal: dimensions[3],
        }}
      >
        <View>
          <StyledText variant="h4">⛔️ Catfish Alert</StyledText>
          <StyledText variant="b2-m">
            {`This profile looks fraudulent.\nWould you like to report?`}
          </StyledText>
        </View>
        <FastImage
          source={{ uri: assets?.catfish }}
          style={{
            height: 74,
            width: 88,
            borderRadius: 12,
          }}
        />
      </View>
      <View
        style={{
          width: '100%',

          flexDirection: 'row',
          paddingHorizontal: dimensions[3],
          alignItems: 'center',
          gap: dimensions[4],
          justifyContent: 'flex-end',
        }}
      >
        <Pressable onPress={onClickIgnore}>
          <StyledText
            style={{
              color: colors.primary.yaleBlue,
            }}
          >
            Ignore
          </StyledText>
        </Pressable>
        <BaseButton
          icon={<ReportIcon color={colors.common.white} size={dimensions[4]} />}
          label="Report and Block"
          size="sm"
          onPress={onClickReport}
        />
      </View>
    </View>
  );
};

export default SuspiciousActivityPrompt;
