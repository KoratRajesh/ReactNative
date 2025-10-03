import { StyledText } from "@components";
import React, { useCallback, useEffect, useState } from "react";
import {  TouchableOpacity } from "react-native";
import { getSnapShotQuery } from "./firestore";
import { useUserDetailsQuery } from "@hooks";
import { HeaderDataProps, HeaderDataPropsRaw, actionTypeEnum } from "./types";
import { EventRegister } from "react-native-event-listeners";
import { convertKeysToCamel } from "@utils/utility";

const Header = React.memo(() => {
    const { data: userData } = useUserDetailsQuery({});
    const [headerData, setHeaderData] = useState<HeaderDataProps | null>(null);
    useEffect(()=>{
        if(userData?.userId){
        const query = getSnapShotQuery(userData?.userId);
        if(!query){
            return;
        }
        const unsubscribe = query.onSnapshot((snapshot) => {
            const data = snapshot.docs?.[0]?.data() as HeaderDataPropsRaw;
            if(!data){
                return
            }
            const result = convertKeysToCamel(data) as HeaderDataProps;
            setHeaderData(result);
        });
        return () => unsubscribe();
    }
    },[userData?.userId])
    const handleAction = useCallback(()=>{
        const { action } = headerData ?? {};
        if(action?.type === actionTypeEnum.DEEPLINK){
           EventRegister.emit('deeplinkv2', {url: action.url ?? '', componentId: 'MemeSwipe'});
        }
    },[headerData])
    if(!headerData){
        return null;
    }
    const { title, subtitle, type, priority, images, imageIcon, progressMeta, action } = headerData; // eslint-disable-line @typescript-eslint/no-unused-vars
    return (
        <TouchableOpacity onPress={handleAction}>
            <StyledText>
                {'title'}
            </StyledText>
        </TouchableOpacity>
    )
})

export default Header;