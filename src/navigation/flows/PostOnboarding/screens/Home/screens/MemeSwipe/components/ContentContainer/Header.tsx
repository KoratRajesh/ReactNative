import {
  BottomSheetRef,
  ProgressBar,
  StyledText,
  BottomSheet,
} from '@components';
import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import { TouchableOpacity, View } from 'react-native';
import { getSnapShotQuery } from './firestore';
import { useToPokeProfiles, useUserDetailsQuery } from '@hooks';
import {
  Action,
  AiProductCopilotModalData,
  FirstProfileModalData,
  FreeProductModalData,
  HeaderDataProps,
  HeaderDataPropsRaw,
  actionTypeEnum,
} from './types';
import { EventRegister } from 'react-native-event-listeners';
import { convertKeysToCamel } from '@utils/utility';
import { borderRadii, colors, dimensions } from '@foundation';
import FastImage from '@d11/react-native-fast-image';
import { Logger } from '@utils';
import FreeProductModal from './FreeProductModal';
import FirstProfileModal from './FirstProfileModal';
import AiProductModal from './AiProductModal';
import { PokeHeader } from '../../../SchmoozedYouMatches/SchmoozedYouScreen';
import BoostProfileWidget from '../BoostProfileWidget';
import ShortcutWidget from '../ShortcutWidget';
import { AnalyticsManager, EventEnum } from '@managers';
import { useNavigation } from '@react-navigation/native';
import { NavigationProp } from '../../types';
import remoteConfig from '@react-native-firebase/remote-config';
import { useCalculateSyGrid } from '../../../SchmoozedYouMatches/hooks';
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
    const [progress, setProgress] = useState<number>(0);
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
    console.log('>>headerData', headerData, userData?.userId); //TOOD  amir remove this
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
            overflow: 'hidden',
          }}
          onPress={() => handleAction(action)}
        >
          {!!progressMeta?.current && (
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
                    source={{ uri: image || '' }}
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
        <BottomSheet
          ref={freeProductModalRef}
          disableBottomPadding
          backgroundStyle={{ backgroundColor: colors.background.lightBlue }}
        >
          <FreeProductModal
            handleAction={handleAction}
            data={
              (headerData.action?.data as FreeProductModalData) || {
                genericHeaderImage: {
                  url: 'https://schmooze-media.s3.ap-south-1.amazonaws.com/static-assets/app-assets/poke/intro-female-1.webp?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Checksum-Mode=ENABLED&X-Amz-Credential=AKIAU6GDXBIN5GHOF4UR%2F20251006%2Fap-south-1%2Fs3%2Faws4_request&X-Amz-Date=20251006T072858Z&X-Amz-Expires=3600&X-Amz-SignedHeaders=host&x-id=GetObject&X-Amz-Signature=df2323546665769c825b69ae451c158347c96e18bc3da3afeceb46fef63c7f0b',
                },
                title:
                  'You have 1 FREE compliment. Guys respond better to compliments!',
                subtitle: '1 compliment left',
                info: {
                  title: 'Compliments are 3x more likely to get a match!',
                  icon: 'http://some url',
                },
                button: {
                  title: 'Get Compliment',
                  icon: 'http://some url',
                  action: {
                    type: 'deeplink',
                    url: 'schmooze://pricing',
                  },
                },
              }
            }
          />
        </BottomSheet>
        <BottomSheet ref={aiProductModalRef}>
          <AiProductModal
            data={
              (headerData.action?.data as AiProductCopilotModalData) || {
                title:
                  'Use “AI COMPLIMENT” for any profile recommendation who caught your eye 👀',
                media: {
                  type: 'IMAGE',
                  url: 'https://schmooze-media.s3.ap-south-1.amazonaws.com/static-assets/app-assets/poke/intro-female-1.webp?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Checksum-Mode=ENABLED&X-Amz-Credential=AKIAU6GDXBIN5GHOF4UR%2F20251006%2Fap-south-1%2Fs3%2Faws4_request&X-Amz-Date=20251006T072858Z&X-Amz-Expires=3600&X-Amz-SignedHeaders=host&x-id=GetObject&X-Amz-Signature=df2323546665769c825b69ae451c158347c96e18bc3da3afeceb46fef63c7f0b',
                },
              }
            }
          />
        </BottomSheet>
        <BottomSheet
          ref={firstProfileBottomSheetRef}
          disableBottomPadding
          backgroundStyle={{ backgroundColor: colors.background.lightBlue }}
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
                : {
                    cta: {
                      text: 'know more',
                    },
                    title: 'First profile is a few swipes away',
                    subtitle:
                      'Every meme you swipe helps us find people who match your vibe. Keep swiping to see your first profile!',
                    imageLeft:
                      'https://schmooze-media.s3.ap-south-1.amazonaws.com/static-assets/app-assets/poke/intro-female-1.webp?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Checksum-Mode=ENABLED&X-Amz-Credential=AKIAU6GDXBIN5GHOF4UR%2F20251006%2Fap-south-1%2Fs3%2Faws4_request&X-Amz-Date=20251006T072858Z&X-Amz-Expires=3600&X-Amz-SignedHeaders=host&x-id=GetObject&X-Amz-Signature=df2323546665769c825b69ae451c158347c96e18bc3da3afeceb46fef63c7f0b',
                    imageRight:
                      'https://schmooze-media.s3.ap-south-1.amazonaws.com/static-assets/app-assets/poke/intro-male-1.webp?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Checksum-Mode=ENABLED&X-Amz-Credential=AKIAU6GDXBIN5GHOF4UR%2F20251006%2Fap-south-1%2Fs3%2Faws4_request&X-Amz-Date=20251006T072940Z&X-Amz-Expires=3600&X-Amz-SignedHeaders=host&x-id=GetObject&X-Amz-Signature=81b09de938f2d9cb09bbb5b1d0b14ae01c184860de465331d1010044fd975b0f',
                  }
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
