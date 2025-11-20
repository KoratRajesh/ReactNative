import {
  BottomSheet,
  BottomSheetRef,
  ProgressBar,
  StyledText,
} from '@components';
import FastImage from '@d11/react-native-fast-image';
import { borderRadii, colors, dimensions } from '@foundation';
import { useToPokeProfiles, useUserDetailsQuery } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import remoteConfig from '@react-native-firebase/remote-config';
import { useNavigation } from '@react-navigation/native';
import { Logger } from '@utils';
import { convertKeysToCamel } from '@utils/utility';
import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Pressable, View } from 'react-native';
import { EventRegister } from 'react-native-event-listeners';
import { FreeProductModal } from '.';
import { PokeHeader } from '../../../SchmoozedYouMatches/SchmoozedYouScreen';
import { useCalculateSyGrid } from '../../../SchmoozedYouMatches/hooks';
import { NavigationProp } from '../../types';
import BoostProfileWidget from '../BoostProfileWidget';
import ShortcutWidget from '../ShortcutWidget';
import AiProductModal from './AiProductModal';
import FirstProfileModal from './FirstProfileModal';
import { getSnapShotQuery } from './firestore';
import {
  Action,
  AiProductCopilotModalData,
  FirstProfileModalData,
  FreeProductModalData,
  HeaderDataProps,
  HeaderDataPropsRaw,
  actionTypeEnum,
} from './types';
const Header = React.memo(
  forwardRef<{ handleMemeSwipe: () => void }>((props, ref) => {
    const navigation = useNavigation<NavigationProp>();
    const [hidePokeHeader, setHidePokeHeader] = useState(false);
    const { sections: syGrid } = useCalculateSyGrid();
    const { data: pokeProfilesData } = useToPokeProfiles();
    const pokeProfiles = useMemo(
      () => pokeProfilesData?.suggestions,
      [pokeProfilesData]
    );
    const freeProductModalRef = useRef<BottomSheetRef>(null);
    const firstProfileBottomSheetRef = useRef<BottomSheetRef>(null);
    const aiProductModalRef = useRef<BottomSheetRef>(null);
    const { data: userData } = useUserDetailsQuery({});
    const [headerData, setHeaderData] = useState<HeaderDataProps | null>(null);
    const [progress, setProgress] = useState<number>(6);
    useEffect(() => {
      setProgress((prev) => {
        if (!headerData?.progressMeta?.current) {
          return prev;
        }
        const initial = headerData.progressMeta.initial;
        const final = headerData.progressMeta.final;
        const current = headerData.progressMeta.current;
        const progressValue = Math.min(
          ((current - initial) / (final - initial)) * 100,
          100
        );
        if (progressValue !== prev) {
          return progressValue;
        }
        return prev;
      });
    }, [headerData?.progressMeta]);
    const handleMemeSwipe = useCallback(() => {
      setHeaderData((prevHeaderData) => {
        if (
          prevHeaderData?.progressMeta?.onChangeAction?.type ===
            actionTypeEnum.MEME_SWIPE &&
          prevHeaderData.progressMeta.current >= 0
        ) {
          return {
            ...prevHeaderData,
            progressMeta: {
              ...prevHeaderData.progressMeta,
              current:
                prevHeaderData.progressMeta.current +
                (prevHeaderData.progressMeta.step || 1),
            },
          };
        }
        return prevHeaderData;
      });
    }, []);

    useImperativeHandle(ref, () => ({ handleMemeSwipe: handleMemeSwipe }));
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
              setHeaderData(null);
              return;
            }
            const data = snapshot.data() as HeaderDataPropsRaw;
            if (!data) {
              setHeaderData(null);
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
    }, [handleMemeSwipe, userData?.userId]);
    const handleAction = useCallback((action?: Action) => {
      if (action?.type === actionTypeEnum.DEEPLINK) {
        EventRegister.emit('deeplink', {
          url: action.url ?? '',
          componentId: 'MemeSwipe',
        });
        firstProfileBottomSheetRef.current?.dismiss();
        aiProductModalRef.current?.dismiss();
        freeProductModalRef.current?.dismiss();
      } else if (action?.type === actionTypeEnum.OPEN_FIRST_PROFILE_MODAL) {
        firstProfileBottomSheetRef.current?.present();
      } else if (
        action?.type === actionTypeEnum.OPEN_AI_PRODUCT_COPILOT_MODAL
      ) {
        aiProductModalRef.current?.present();
      } else if (action?.type === actionTypeEnum.OPEN_FREE_PRODUCT_MODAL) {
        freeProductModalRef.current?.present();
      }
    }, []);
    const onPressBoostProfileWidget = useCallback(() => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.ProfileBoostWidget,
        eventName: 'Clicked CTA',
      });
      navigation.navigate('UserProfile', {
        screen: 'UserProfileOverview',
        params: {
          openBoostProfile: true,
        },
      });
    }, [navigation]);
    const onPressShortcutWidget = useCallback(() => {
      const variant = remoteConfig().getString('shortcut_widget_variant');
      AnalyticsManager.logEvent({
        eventType: EventEnum.FeedScreen,
        eventName: 'Shortcut Widget Clicked',
        properties: {
          variant: variant === 'A' ? 'Shortcut Screen' : 'Pricing Screen',
        },
      });
      if (variant === 'A') {
        navigation.navigate('Home', {
          screen: 'Shortcut',
        });
      } else {
        navigation.navigate('Monetization', {
          screen: 'Pricing',
          params: {
            groupType: 'SHORTCUT_PROFILE',
            isSwipeable: true,
          },
        });
      }
    }, [navigation]);
    const u2_pokes_count = useMemo(() => {
      return (
        syGrid?.find((item) => item.title == 'Poked you')?.data?.length ?? 0
      );
    }, [syGrid]);
    const onPokeHeaderPress = useCallback(() => {
      navigation.navigate('SchmoozedYou');
      setHidePokeHeader(true);
    }, [navigation]);
    if (!headerData) {
      if (!hidePokeHeader && pokeProfiles?.length) {
        return (
          <PokeHeader
            source="meme-swipe"
            u2_pokes_count={u2_pokes_count}
            onPress={onPokeHeaderPress}
          />
        );
      } else {
        return (
          <>
            <BoostProfileWidget
              onPressBoostProfileWidget={onPressBoostProfileWidget}
            />
            <ShortcutWidget onPressShortcutWidget={onPressShortcutWidget} />
          </>
        );
      }
    }
    const { title, subtitle, images, imageIcon, progressMeta, action } =
      headerData;
    return (
      <>
        <Pressable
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
            overflow: 'hidden',
          }}
          onPress={() => handleAction(action)}
        >
          {!!progressMeta && progressMeta.current >= 0 && (
            <View
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
              }}
            >
              <ProgressBar
                backgroundColor={colors.divider.dividerWhiteDiv}
                progress={progress}
                variant="xs"
              />
            </View>
          )}
          <View
            style={{
              justifyContent: 'space-between',
              flex: 1,
              alignItems: 'flex-start',
              marginRight: dimensions[2],
            }}
          >
            <StyledText
              style={{ color: colors.typography.blueDivText, letterSpacing: 1 }}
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
                    source={{ uri: image || '' }}
                    style={{
                      width: dimensions[10],
                      height: dimensions[10],
                      borderRadius: 20,
                      borderWidth: index < images.length - 1 ? 2 : 0,
                      borderColor: colors.primary.blueShadesBlue_11,
                      zIndex: index * -1,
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
                  alignSelf: 'center',
                  bottom: -dimensions[2.5],
                }}
              />
            )}
          </View>
        </Pressable>
        <BottomSheet
          ref={freeProductModalRef}
          disableBottomPadding
          backgroundStyle={{ backgroundColor: colors.background.lightBlue }}
        >
          <FreeProductModal
            data={(headerData.action?.data as FreeProductModalData) || null}
            handleAction={handleAction}
          />
        </BottomSheet>
        <BottomSheet ref={aiProductModalRef}>
          <AiProductModal
            data={
              (headerData.action?.data as AiProductCopilotModalData) || null
            }
          />
        </BottomSheet>
        <BottomSheet
          ref={firstProfileBottomSheetRef}
          disableBottomPadding
          backgroundStyle={{ backgroundColor: colors.background.lightBlue }}
          handleIndicatorStyle={{
            backgroundColor: colors.divider.dividerBlueDiv,
            height: dimensions[1.5],
            marginBottom: dimensions[1],
            width: dimensions[11],
          }}
        >
          <FirstProfileModal
            handleAction={handleAction}
            data={
              headerData.action?.data
                ? ({
                    ...headerData.action.data,
                    progressMeta: progressMeta
                      ? {
                          ...progressMeta,
                          current: progress,
                        }
                      : null,
                  } as FirstProfileModalData)
                : null
            }
          />
        </BottomSheet>
      </>
    );
  })
);

Header.displayName = 'Header';

export default Header;

// const testHeaderData = {"action": {"data": {}, "type": "DEEPLINK", "url": "schmooze://userProfileEdit"}, "id": "complete_profile_male_low", "imageIcon": "", "images": [null], "priority": 1, "progressMeta": null, "subtitle": "Fill your profile with good things about you & impress them!", "title": "💯 COMPLETE YOUR PROFILE", "type": "COMPLETE_PROFILE"}
