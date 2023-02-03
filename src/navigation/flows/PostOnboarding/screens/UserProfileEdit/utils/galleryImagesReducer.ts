type GalleryImage =
  | { remoteUrl: string }
  | { localFileUrl: string }
  | {
      remoteUrl: string;
      localFileUrl: string;
    };

type Data = {
  images: Map<string, GalleryImage>;
};

type Payload =
  | {
      action: 'ADD_NEW_IMAGE';
      localFileUrl: string;
    }
  | {
      action: 'UPDATE_REMOTE_URL';
      localFileUrl: string;
      remoteUrl: string;
    }
  | {
      action: 'REMOVE';
      localFileUrl: string;
    }
  | {
      action: 'REMOVE';
      remoteUrl: string;
    };

const galleryImagesReducer = (data: Data, payload: Payload) => {
  const imageData =
    payload.action === 'UPDATE_REMOTE_URL'
      ? data.images.get(payload.localFileUrl)
      : null;

  switch (payload.action) {
    case 'ADD_NEW_IMAGE':
      data.images.set(payload.localFileUrl, {
        localFileUrl: payload.localFileUrl,
      });

      return { ...data };
    case 'REMOVE':
      if ('remoteUrl' in payload && data.images.has(payload.remoteUrl)) {
        data.images.delete(payload.remoteUrl);
      } else if (
        'localFileUrl' in payload &&
        data.images.has(payload.localFileUrl)
      ) {
        data.images.delete(payload.localFileUrl);
      }

      return { ...data };
    case 'UPDATE_REMOTE_URL':
      if (imageData) {
        imageData['remoteUrl'] = payload.remoteUrl;
        data.images.set(payload.localFileUrl, imageData);

        return { ...data };
      }

      return data;
  }
};

export default galleryImagesReducer;
export { GalleryImage };
