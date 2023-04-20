import { fetcher, getHeaders } from '../../utils';

import {
  MemeSwipeableItem,
  PromoSwipeableItem,
  SwipeableItemBase,
} from '@types';
import {
  SaveMemeStatusAPIPayload,
  SaveMemeStatusAPIRawResponse,
  ShareMemeAPIPayload,
  DownloadMemeAPIPayload,
  SwipeableContentAPIPayload,
  SwipeableContentAPIRawResponse,
} from './types';

const PATH_PREFIX = '/v1/posts';

/**
 * @description
 * Used to fetch memes to swipe for the user.
 *
 * @endpoint `/v1/posts/fetch`
 *
 * @param {string} data.authToken - Auth token provided at the time of signing in.
 * @param {boolean} data.hasVideo
 * Whether the content should also have videos apart from photos.
 */
export const getSwipeableContent = async ({
  abortSignal,
  authToken,
  hasVideo = true,
}: SwipeableContentAPIPayload) => {
  const { data } = await fetcher<SwipeableContentAPIRawResponse>(
    `${PATH_PREFIX}/fetch?v=${hasVideo}`,
    {
      headers: getHeaders({ authToken }),
      signal: abortSignal,
    }
  );

  const parsedData = data.map((item) => {
    const commonAttributes = {
      blurhash: item.blur_hash,
      bucket: item.bucket,
      contentUrl: item.content_url,
      id: item.id,
      isLastItem: item.is_last_post,
      meta: item.meta,
      shareUrl: item.share_url,
      type: item.type,
    } satisfies SwipeableItemBase;

    if ('is_promo' in item && item.is_promo) {
      const parsedPromoItem: PromoSwipeableItem = {
        ...commonAttributes,
        isPromo: true,
        promoData: {
          actionUrl: item.promo_meta.cta_uri,
          iconUrl: item.promo_meta.cta_icon,
          label: item.promo_meta.cta_text,
        },
      };

      return parsedPromoItem;
    }

    const parsedMemeItem: MemeSwipeableItem = {
      ...commonAttributes,
      isPromo: false,
      hasAudio: 'has_audio' in item && !!item.has_audio,
    };

    if ('share_with' in item && item.share_with && item.share_with.length > 0) {
      /**
       * At the time of writing this, the `share_with` field if not null and empty, there
       * will be only 1 item in the array. To cut off unnecessary depth in this data, the
       * data is flattened in the form of an object and not array of single object.
       */
      const shareWithDetails = item.share_with[0];

      parsedMemeItem.shareWith = {
        chatRoomId: shareWithDetails.chatroom_id,
        firstName: shareWithDetails.first_name,
        hasTooltip: shareWithDetails.show_tooltip,
        profilePhotoUrl: shareWithDetails.profile_photo,
        userId: shareWithDetails.user_id,
      };
    }

    return parsedMemeItem;
  });

  return parsedData;
};

/**
 * @description
 * Used to record action on meme performed by the user.
 *
 * @endpoint `/v1/posts/interact/{data.id}/${data.action}`
 *
 * @param {string} data.authToken - Auth token provided at the time of signing in.
 * @param {string} data.action
 * Action performed on meme. Possible values are "left" and "right".
 * @param {string} data.bucket - Storage bucket value provided with the meme.
 * @param {number} data.memeId - ID of the meme on which action is performed.
 * @param {number} data.meta - Metadata provided with the meme.
 * @param {number} data.shownAt - Time at which the meme was displayed to the user.
 */
export const saveMemeStatus = async ({
  abortSignal,
  action,
  authToken,
  bucket,
  memeId,
  meta,
  shownAt,
}: SaveMemeStatusAPIPayload) => {
  // Time for which the meme was displayed to the user (in seconds).
  const screenTime = (new Date().getTime() - shownAt.getTime()) / 1000;

  const { success } = await fetcher<SaveMemeStatusAPIRawResponse>(
    `${PATH_PREFIX}/interact/${memeId}/${action}`,
    {
      method: 'POST',
      headers: getHeaders({ authToken }),
      body: JSON.stringify({
        meta,
        screenTime,
        post_bucket: bucket,
      }),
      signal: abortSignal,
    }
  );

  if (!success) {
    throw new Error(
      `Failed to record meme interaction (${action} swipe) for ${memeId}`
    );
  }
};

export const memeShare = async (payload: ShareMemeAPIPayload) => {
  const { abortSignal, authToken, ...data } = payload;
  console.log('reached one two three');
  const { success } = await fetcher<SaveMemeStatusAPIRawResponse>(
    `${PATH_PREFIX}/interact/share/${data.memeId}`,
    {
      method: 'POST',
      headers: getHeaders({ authToken }),
      body: JSON.stringify({
        ...(data.sharePlatformName && {
          share_platform_name: data.sharePlatformName,
        }),
        ...(data.platformId && { platformId: data.platformId }),
        ...(data.contactList && {
          contactList: data.contactList.map((item) => ({
            contact_no: item.contactNo,
            contact_name: item.contactName,
          })),
        }),
        type: data.type,
        ...(data.chatroomList && { chatroom_list: data.chatroomList }),
      }),
      signal: abortSignal,
    }
  );
  console.log(success);
  if (!success) {
    throw new Error(`Failed to record meme share`);
  }
};

export const memeDownload = async (payload: DownloadMemeAPIPayload) => {
  const { authToken, memeId } = payload;
  const { success } = await fetcher<SaveMemeStatusAPIRawResponse>(
    `${PATH_PREFIX}/interact/${memeId}/save`,
    {
      method: 'POST',
      headers: getHeaders({ authToken }),
    }
  );
  console.log(success);
  if (!success) {
    throw new Error(`Failed to record meme share`);
  }
};
