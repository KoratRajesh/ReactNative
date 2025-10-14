import { ProgressBar, StyledText } from '@components';
import React, { useCallback, useEffect, useState } from 'react';
import { TouchableOpacity, View } from 'react-native';
import { getSnapShotQuery } from './firestore';
import { useUserDetailsQuery } from '@hooks';
import { HeaderDataProps, HeaderDataPropsRaw, actionTypeEnum } from './types';
import { EventRegister } from 'react-native-event-listeners';
import { convertKeysToCamel } from '@utils/utility';
import { borderRadii, colors, dimensions } from '@foundation';
import FastImage from '@d11/react-native-fast-image';
import { Logger } from '@utils';

const Header = React.memo(() => {
  const { data: userData } = useUserDetailsQuery({});
  const [headerData, setHeaderData] = useState<HeaderDataProps | null>(null);
  useEffect(() => {
    if (userData?.userId) {
      const query = getSnapShotQuery(userData?.userId);
      if (!query) {
        return;
      }
      query.get().then((doc) => {
        if (doc.exists()) {
          const data = doc.data() as HeaderDataPropsRaw;
          if (!data) {
            return;
          }
          const result = convertKeysToCamel(data) as HeaderDataProps;
          setHeaderData(result);
        }
      });
      const unsubscribe = query.onSnapshot(
        (snapshot) => {
          if (!snapshot.exists()) {
            return;
          }
          const data = snapshot.data() as HeaderDataPropsRaw;
          if (!data) {
            return;
          }
          const result = convertKeysToCamel(data) as HeaderDataProps;
          setHeaderData(result);
        },
        (error) => {
          Logger.error({ error });
        }
      );
      return () => unsubscribe();
    }
  }, [userData?.userId]);
  const handleAction = useCallback(() => {
    const { action } = headerData ?? {};
    if (action?.type === actionTypeEnum.DEEPLINK) {
      EventRegister.emit('deeplink', {
        url: action.url ?? '',
        componentId: 'MemeSwipe',
      });
    }
  }, [headerData]);
  if (!headerData) {
    return null;
  }
  const { title, subtitle, images, imageIcon, progressMeta, action } =
    headerData; // eslint-disable-line @typescript-eslint/no-unused-vars
  console.log('>>data', headerData, userData?.userId);
  return (
    <TouchableOpacity
      disabled={!action?.type}
      style={{
        backgroundColor: colors.primary.blueShadesBlue_11,
        borderRadius: borderRadii.md,
        padding: dimensions[2],
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderWidth: 1,
        borderColor: colors.divider.dividerBlueDiv,
      }}
      onPress={handleAction}
    >
      {!!progressMeta && (
        <ProgressBar
          backgroundColor={colors.divider.dividerWhiteDiv}
          progress={progressMeta?.current ?? 0}
          variant="xs"
        />
      )}
      <View
        style={{
          justifyContent: 'space-between',
          flex: 1,
          alignItems: 'flex-start',
        }}
      >
        <StyledText
          style={{ color: colors.typography.blueDivText }}
          variant="b2-m"
        >
          {title}
        </StyledText>
        <StyledText
          variant="b2-m"
          style={{
            color: colors.primary.blueShadesBlue_1,
            flexShrink: 1,
            marginTop: dimensions[1],
          }}
        >
          {subtitle}
        </StyledText>
      </View>
      <View>
        {!!images.length && (
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: dimensions[2],
            }}
          >
            {images.map((image, index) => (
              <FastImage
                key={image + index.toString()}
                resizeMode="cover"
                source={{ uri: image }}
                style={{
                  width: dimensions[10],
                  height: dimensions[10],
                  borderRadius: 20,
                  marginLeft: index ? -dimensions[5] : 0,
                }}
              />
            ))}
          </View>
        )}
        {!!imageIcon && (
          <FastImage
            source={{ uri: imageIcon }}
            style={{
              width: dimensions[5],
              height: dimensions[5],
              borderRadius: 10,
              position: 'absolute',
              left: dimensions[5],
              top: dimensions[5],
              bottom: -dimensions[2.5],
            }}
          />
        )}
      </View>
    </TouchableOpacity>
  );
});

export default Header;
