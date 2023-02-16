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
      action: 'REMOVE';
      localFileUrl: string;
      callback?: (imageMap: Data['images']) => void;
    }
  | {
      action: 'REMOVE';
      remoteUrl: string;
      callback?: (imageMap: Data['images']) => void;
    }
  | {
      action: 'INITIALIZE_WITH_REMOTE';
      urlList: string[];
    }
  | {
      action: 'RE_INITIALIZE_WITH_REMOTE';
      urlList: string[];
    }
  | {
      action: 'UPDATE_REMOTE_URL';
      localFileUrl: string;
      remoteUrl: string;
      callback?: (imageMap: Data['images']) => void;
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

      return { images: data.images };
    case 'INITIALIZE_WITH_REMOTE':
      if (data.images.size > 0) {
        return data;
      }

      payload.urlList.forEach((url) => {
        data.images.set(url, { remoteUrl: url });
      });

      return { images: data.images };
    case 'RE_INITIALIZE_WITH_REMOTE':
      data.images.clear();
      payload.urlList.forEach((url) => {
        data.images.set(url, { remoteUrl: url });
      });

      return { images: data.images };
    case 'REMOVE':
      if ('remoteUrl' in payload && data.images.has(payload.remoteUrl)) {
        data.images.delete(payload.remoteUrl);
      } else if (
        'localFileUrl' in payload &&
        data.images.has(payload.localFileUrl)
      ) {
        data.images.delete(payload.localFileUrl);
      }

      setTimeout(() => {
        if (payload.callback) {
          payload.callback(data.images);
        }
      });

      return { images: data.images };
    case 'UPDATE_REMOTE_URL':
      if (imageData) {
        imageData['remoteUrl'] = payload.remoteUrl;
        data.images.set(payload.localFileUrl, imageData);

        setTimeout(() => {
          if (payload.callback) {
            payload.callback(data.images);
          }
        });

        return { images: data.images };
      }

      return data;
  }
};

export default galleryImagesReducer;
export type { GalleryImage };
