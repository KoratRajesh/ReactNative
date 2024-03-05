import { fetcher, getHeaders } from '../../utils';

import type {
  MemeSwipeableItem,
  PromoSwipeableItem,
  SwipeableItemBase,
} from '@types';
import type {
  InviteMemeInteractionProps,
  InviteMemeInteractionResponse,
  InviteSharePayload,
  InviteSwipeableContentAPIRawResponse,
  SaveDownloadMemeInteractionAPIPayload,
  SaveDownloadMemeInteractionAPIResponse,
  SaveMemeStatusAPIPayload,
  SaveMemeStatusAPIRawResponse,
  SaveShareMemeInteractionAPIPayload,
  SaveShareMemeInteractionRequestBody,
  SaveBookmarkPayload,
  SaveBookmarkResponse,
  SwipeableContentAPIPayload,
  SwipeableContentAPIRawResponse,
  DeleteBookmarkPayload,
  DeleteBookmarkResponse,
  FetchBookmarkPayload,
  FetchBookmarkResponse,
  ScreenshotMemeInteractionAPI,
  ShareUrlAPIPayload,
  ShareUrlAPIRawResponse,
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
const getSwipeableContent = async ({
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

  let isLastBatch = false;
  const parsedData = data.map((item) => {
    const commonAttributes = {
      blurhash: item.content_blurhash,
      bucket: item.bucket,
      contentUrl: item.content_url,
      id: item.id,
      isLastItem: item.is_last_post,
      meta: item.meta,
      shareUrl: item.share_url,
      type: item.type,
      tags: item.tags,
      score: item.score,
      isBookmarked: false,
      platformUrl: item.platform_url,
      handleName: item.handle_name,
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
      autoplayVideo: 'autoplay_video' in item && !!item.autoplay_video,
      thumbnailUrl: 'thumbnail_url' in item ? item.thumbnail_url : '',
      playbackDuration:
        'playback_duration' in item ? item.playback_duration : undefined,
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

    if (item.bucket === 'user_per_day_exhaustion') {
      isLastBatch = true;
    }

    return parsedMemeItem;
  });

  return {
    isLastBatch,
    list: parsedData,
  };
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
const saveMemeStatus = async ({
  abortSignal,
  action,
  authToken,
  bucket,
  memeId,
  meta,
  screenTime,
  tags,
  playbackDuration,
  reportReason,
}: SaveMemeStatusAPIPayload) => {
  // Time for which the meme was displayed to the user (in seconds).

  const { success } = await fetcher<SaveMemeStatusAPIRawResponse>(
    `${PATH_PREFIX}/interact/${memeId}/${action}`,
    {
      method: 'POST',
      headers: getHeaders({ authToken }),
      body: JSON.stringify({
        meta,
        screen_time: screenTime,
        post_bucket: bucket,
        tags: tags,
        report_reason: reportReason,
        playback_duration: playbackDuration,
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

const saveShareMemeInteraction = async ({
  abortSignal,
  authToken,
  ...data
}: SaveShareMemeInteractionAPIPayload) => {
  const requestBody: SaveShareMemeInteractionRequestBody = {
    type: data.type,
  };

  if (data.platformName) {
    requestBody.share_platform_name = data.platformName;
  }

  if (data.platformId) {
    requestBody.platform_id = data.platformId;
  }

  if (data.contactList) {
    requestBody.contact_list = data.contactList.map((contact) => {
      return {
        contact_name: contact.contactName,
        contact_no: contact.contactNo,
      };
    });
  }

  if (data.chatroomList) {
    requestBody.chatroom_list = data.chatroomList;
  }

  const response = await fetcher<SaveMemeStatusAPIRawResponse>(
    `${PATH_PREFIX}/interact/share/${data.memeId}`,
    {
      method: 'POST',
      headers: getHeaders({ authToken }),
      body: JSON.stringify(requestBody),
      signal: abortSignal,
    }
  );
  if (!response.success) {
    throw new Error('Failed to share meme');
  }
};

const getShareUrl = async ({
  authToken,
  inviteUrl,
  postId,
  platformId,
}: ShareUrlAPIPayload) => {
  const { data } = await fetcher<ShareUrlAPIRawResponse>(
    `${PATH_PREFIX}/generate/share-url`,
    {
      method: 'POST',
      headers: getHeaders({ authToken }),
      body: JSON.stringify({
        invite_url: inviteUrl,
        post_id: postId,
        platform_id: platformId,
      }),
    }
  );

  return { shareUrl: data.share_url };
};

const saveDownloadMemeInteraction = async ({
  authToken,
  memeId,
}: SaveDownloadMemeInteractionAPIPayload) => {
  const { success } = await fetcher<SaveDownloadMemeInteractionAPIResponse>(
    `${PATH_PREFIX}/interact/${memeId}/save`,
    {
      method: 'POST',
      headers: getHeaders({ authToken }),
    }
  );
  if (!success) {
    throw new Error('Failed to download meme');
  }
};

const screenShotMemeInteraction = async ({
  authToken,
  memeId,
  viewType,
}: ScreenshotMemeInteractionAPI) => {
  const { success } = await fetcher<SaveDownloadMemeInteractionAPIResponse>(
    `${PATH_PREFIX}/interact/${memeId}/screenshot`,
    {
      method: 'POST',
      headers: getHeaders({ authToken }),
      body: JSON.stringify({
        view_type: viewType,
      }),
    }
  );
  if (!success) {
    throw new Error('Failed to screenshot meme');
  }
};

const getInviteSwipeableContent = async ({ abortSignal, authToken }) => {
  const { data } = await fetcher<InviteSwipeableContentAPIRawResponse>(
    `${PATH_PREFIX}/pre-launch/fetch`,
    {
      headers: getHeaders({ authToken }),
      signal: abortSignal,
    }
  );

  const parsedData = data.posts.map((item) => {
    const commonAttributes = {
      blurhash: item.content_blurhash,
      bucket: item.bucket,
      contentUrl: item.content_url,
      id: item.id,
      isLastItem: item.is_last_post,
      meta: item.meta,
      shareUrl: item.share_url,
      type: item.type,
      score: item.score,

      tags: item.tags.map((item) => {
        return { name: item.name, id: item.id, tag_type_id: item.tag_type_id };
      }),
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
      autoplayVideo: 'autoplay_video' in item && !!item.autoplay_video,
      thumbnailUrl: 'thumbnail_url' in item ? item.thumbnail_url : '',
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

  return {
    list: parsedData,
    sessionId: data.session_id,
    lastStatus: data.last_status,
  };
};

const saveInviteMemeInteraction = async ({
  authToken,
  posts,
  sessionId,
}: InviteMemeInteractionProps) => {
  const { data } = await fetcher<InviteMemeInteractionResponse>(
    `${PATH_PREFIX}/pre-launch/interactions`,
    {
      method: 'POST',
      headers: getHeaders({ authToken }),
      body: JSON.stringify({
        posts: posts,
        session_id: sessionId,
      }),
    }
  );
  return data;
};

const saveInviteShareInteraction = async ({
  authToken,
  platformId,
  sessionId,
}: InviteSharePayload) => {
  const data = await fetcher<{ success: boolean }>(
    `${PATH_PREFIX}/pre-launch/${sessionId}/share/${platformId}`,
    {
      method: 'POST',
      headers: getHeaders({ authToken }),
      body: JSON.stringify({}),
    }
  );
  return data;
};

/**
 * @description
 * Used to fetch bookmarks for the user.
 *
 * @endpoint `/v1/posts/bookmarks/me?offset={offset}&limit={limit}`
 *
 * @param {string} data.authToken - Auth token provided at the time of signing in.
 */

const fetchBookmarks = async ({
  authToken,
  offset,
  limit,
  abortSignal,
}: FetchBookmarkPayload) => {
  const data = await fetcher<FetchBookmarkResponse>(
    `${PATH_PREFIX}/bookmarks/me?offset=${offset}&limit=${limit}`,
    {
      method: 'GET',
      headers: getHeaders({ authToken }),
      signal: abortSignal,
    }
  );
  return {
    success: data.success,
    bookmarks: data.data.map((bookmark) => {
      return {
        bookmarkId: bookmark.bookmark_id,
        postId: bookmark.post_id,
        type: bookmark.type,
        contentUrl: bookmark.content_url,
        shareUrl: bookmark.share_url,
      };
    }),
  };
};

/**
 * @description
 * Used to post bookmarks for the user.
 *
 * @endpoint `/v1/posts/interact/${postId}/bookmark`
 *
 * @param {string} data.authToken - Auth token provided at the time of signing in.
 * @param {string} data.postId - PostId that is to be bookmarked.
 */

const saveBookMarkInteraction = async ({
  authToken,
  postId,
}: SaveBookmarkPayload) => {
  const data = await fetcher<SaveBookmarkResponse>(
    `${PATH_PREFIX}/interact/${postId}/bookmark`,
    {
      method: 'POST',
      headers: getHeaders({ authToken }),
    }
  );
  return {
    success: data.success,
    bookmarkId: data.data.bookmark_id,
  };
};

/**
 * @description
 * Used to post bookmarks for the user.
 *
 * @endpoint `/v1/posts/interact/bookmark/${bookmarkId}`
 *
 * @param {string} data.authToken - Auth token provided at the time of signing in.
 * @param {string} data.bookmarkId - BookmarkId that is to be removed from bookmarks.
 */

const deleteBookMarkInteraction = async ({
  authToken,
  abortSignal,
  bookmarkId,
}: DeleteBookmarkPayload) => {
  const data = await fetcher<DeleteBookmarkResponse>(
    `${PATH_PREFIX}/interact/bookmark/${bookmarkId}`,
    {
      method: 'DELETE',
      headers: getHeaders({ authToken }),
      signal: abortSignal,
    }
  );
  return data;
};

export {
  deleteBookMarkInteraction,
  fetchBookmarks,
  getSwipeableContent,
  getInviteSwipeableContent,
  saveBookMarkInteraction,
  saveMemeStatus,
  saveInviteMemeInteraction,
  saveShareMemeInteraction,
  saveDownloadMemeInteraction,
  saveInviteShareInteraction,
  screenShotMemeInteraction,
  getShareUrl,
};
