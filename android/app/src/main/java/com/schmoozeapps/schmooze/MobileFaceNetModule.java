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
import com.facebook.react.bridge.WritableMap;
import com.facebook.react.bridge.Arguments;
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
            
            // Use compareAsync method which includes face detection and cropping
            mobileFaceNet.compareAsync(bmp1, bmp2, new MobileFaceNet.FaceComparisonCallback() {
                @Override
                public void onResult(boolean isSamePerson, float similarity) {
                    promise.resolve((double) similarity);
                }
                
                @Override
                public void onError(Exception e) {
                    promise.reject("COMPARISON_ERROR", e.getMessage());
                }
            });
            
        } catch (Exception e) {
            promise.reject("COMPARISON_ERROR", e.getMessage());
        }
    }
    
    @ReactMethod
    public void compareWithResult(String bitmap1, String bitmap2, Promise promise) {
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
            
            // Use compareAsync method which includes face detection and cropping
            mobileFaceNet.compareAsync(bmp1, bmp2, new MobileFaceNet.FaceComparisonCallback() {
                @Override
                public void onResult(boolean isSamePerson, float similarity) {
                    WritableMap result = Arguments.createMap();
                    result.putDouble("similarity", (double) similarity);
                    result.putBoolean("isMatch", isSamePerson);
                    promise.resolve(result);
                }
                
                @Override
                public void onError(Exception e) {
                    promise.reject("COMPARISON_ERROR", e.getMessage());
                }
            });
            
        } catch (Exception e) {
            promise.reject("COMPARISON_ERROR", e.getMessage());
        }
    }
    
    private Bitmap getBitmapFromString(String encodedString) {
        try {
            // Check if it's a base64 encoded string
            if (encodedString.startsWith("data:image")) {
                // Extract base64 part from data URL
                String base64String = encodedString.substring(encodedString.indexOf(",") + 1);
                byte[] decodedBytes = Base64.decode(base64String, Base64.DEFAULT);
                return BitmapFactory.decodeByteArray(decodedBytes, 0, decodedBytes.length);
            } else if (encodedString.startsWith("file://") || encodedString.startsWith("content://")) {
                // Handle file URI
                Context context = getReactApplicationContext();
                Uri uri = Uri.parse(encodedString);
                InputStream inputStream = context.getContentResolver().openInputStream(uri);
                return BitmapFactory.decodeStream(inputStream);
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