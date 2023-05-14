import { View } from 'react-native';
import { Image } from 'expo-image';
import { BottomSheetRef, StyledText } from '@components';
import { colors } from '@foundation';
import styles from './styles';
import RecentSection from './RecentSection';
import ContactsSection from './ContactsSection';
import ChatDMSection from './ChatDMSection';
import PlatformSection from './PlatformSection';
import { SearchChatlistBottomSheet } from './SearchChatlistBottomSheet';
import { RefObject, useContext, useRef } from 'react';
import { ShareToContactsBottomSheet } from './ShareContactsBottomSheet';
import { useChatListQuery } from '@hooks';
import { MemeSheetContext } from './providers/ShareProvider';
const BottomSheetContent = ({ url, type }) => {
  const chatListSearchRef = useRef<BottomSheetRef>(null);
  const { contactSearchRef } = useContext(MemeSheetContext);
  const ref = contactSearchRef as RefObject<BottomSheetRef>;
  const { data, isLoading, isError } = useChatListQuery({
    chatListType: 'matchesAndOutreach',
    chatRoomType: 'both',
  });

  return (
    <View style={styles.container}>
      <View style={{ backgroundColor: colors.chillGrey1 }}>
        <View style={styles.imageWrapper}>
          <Image source={url} style={styles.image} />
          <StyledText style={{ color: colors.vampireBlack }} variant="b2-m">
            Laugh the way you live
          </StyledText>
        </View>

        <View style={{ marginVertical: 12, marginHorizontal: 4 }}>
          <PlatformSection type={type} url={url} />
        </View>
      </View>
      <RecentSection chatRoomData={data} />
      <ChatDMSection data={data} isError={isError} isLoading={isLoading} />
      <ContactsSection
        chatDataLength={data ? data.length : undefined}
        contactSearchRef={ref}
        onPressSearch={() => {
          contactSearchRef?.current?.present();
        }}
      />
      <ShareToContactsBottomSheet
        onPressBack={() => {
          contactSearchRef?.current?.dismiss();
        }}
      />
      <SearchChatlistBottomSheet
        ref={chatListSearchRef}
        onPressBack={() => {
          chatListSearchRef.current?.dismiss();
        }}
      />
    </View>
  );
};

export default BottomSheetContent;
