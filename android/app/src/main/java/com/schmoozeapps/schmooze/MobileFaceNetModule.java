package com.schmoozeapps.schmooze;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.net.Uri;
import android.util.Base64;

import androidx.annotation.NonNull;

import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.module.annotations.ReactModule;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;

@ReactModule(name = MobileFaceNetModule.NAME)
public class MobileFaceNetModule extends ReactContextBaseJavaModule {
    public static final String NAME = "MobileFaceNet";
    
    private MobileFaceNet mobileFaceNet;
    
    public MobileFaceNetModule(ReactApplicationContext reactContext) {
        super(reactContext);
        try {
            mobileFaceNet = new MobileFaceNet(reactContext.getAssets());
        } catch (IOException e) {
            e.printStackTrace();
        }
    }
    
    @Override
    @NonNull
    public String getName() {
        return NAME;
    }
    
    @ReactMethod
    public void compare(String bitmap1, String bitmap2, Promise promise) {
        try {
            Bitmap bmp1 = getBitmapFromString(bitmap1);
            Bitmap bmp2 = getBitmapFromString(bitmap2);
            
            if (bmp1 == null || bmp2 == null) {
                promise.reject("INVALID_BITMAP", "Failed to decode bitmap from string");
                return;
            }
            
            if (mobileFaceNet == null) {
                promise.reject("MODEL_NOT_LOADED", "MobileFaceNet model not loaded");
                return;
            }
            
            float similarity = mobileFaceNet.compare(bmp1, bmp2);
            promise.resolve((double) similarity);
            
        } catch (Exception e) {
            promise.reject("COMPARISON_ERROR", e.getMessage());
        }
    }
    
    private Bitmap getBitmapFromString(String encodedString) {
        try {
            // Check if it's a base64 encoded string
            if (encodedString.startsWith("data:image")) {
                String base64String = encodedString.substring(encodedString.indexOf(",") + 1);
                byte[] decodedBytes = Base64.decode(base64String, Base64.DEFAULT);
                return BitmapFactory.decodeByteArray(decodedBytes, 0, decodedBytes.length);
            } else if (encodedString.startsWith("file://") || encodedString.startsWith("content://")) {
                Context context = getReactApplicationContext();
                Uri uri = Uri.parse(encodedString);
                InputStream inputStream = context.getContentResolver().openInputStream(uri);
                Bitmap sourceBitmap = BitmapFactory.decodeStream(inputStream);
                float aspectRatio = sourceBitmap.getWidth() / (float) sourceBitmap.getHeight();
                int targetHeight = Math.round(128 / aspectRatio);
                return Bitmap.createScaledBitmap(sourceBitmap, 128, targetHeight, true);
            } else {
                // Assume it's a direct base64 string
                byte[] decodedBytes = Base64.decode(encodedString, Base64.DEFAULT);
                return BitmapFactory.decodeByteArray(decodedBytes, 0, decodedBytes.length);
            }
        } catch (Exception e) {
            e.printStackTrace();
            return null;
        }
    }
} 