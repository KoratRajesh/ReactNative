import { BaseButton, ReportIcon, StyledText } from '@components';

import { colors, dimensions } from '@foundation';
import { AnalyticsManager, EventEnum } from '@managers';
import FastImage from 'react-native-fast-image';
import { useEffect } from 'react';
import { Pressable, View } from 'react-native';

const SuspiciousActivityPrompt = ({ onClickIgnore, onClickReport }) => {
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
        backgroundColor: colors._newColors.common.white,
        borderRadius: 8,
        gap: dimensions[3],
        marginHorizontal: dimensions[5],
      }}
    >
      <View
        style={{
          backgroundColor: colors._newColors.monoVariants.chillGrey_1,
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
            uri: 'https://res.cloudinary.com/schmooze/image/upload/v1707744695/app-assets/flyingDodge_kezjqy.webp',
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
          source={{
            uri: 'https://vormir.schmooze.tech/app-assets/gifs/catfish.gif',
          }}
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
              color: colors._newColors.primary.yaleBlue,
            }}
          >
            Ignore
          </StyledText>
        </Pressable>
        <BaseButton
          label="Report and Block"
          size="sm"
          icon={
            <ReportIcon
              color={colors._newColors.common.white}
              size={dimensions[4]}
            />
          }
          onPress={onClickReport}
        />
      </View>
    </View>
  );
};

export default SuspiciousActivityPrompt;
