package com.schmoozeapps.schmooze;

import com.google.firebase.messaging.FirebaseMessagingService;
import com.google.firebase.messaging.RemoteMessage;
import com.webengage.sdk.android.WebEngage;
import java.util.Map;

public class MyFirebaseMessagingService extends FirebaseMessagingService {

    @Override
    public void onMessageReceived(RemoteMessage remoteMessage) {
        Map<String, String> data = remoteMessage.getData();
        if (data != null) {
            if (data.containsKey("source") && "webengage".equals(data.get("source"))) {
                WebEngage.get().receive(data);
            } 
        }
    }

    @Override
    public void onNewToken(String token) {
        super.onNewToken(token);
        // Register the new token with WebEngage
        WebEngage.get().setRegistrationID(token);
    }
}