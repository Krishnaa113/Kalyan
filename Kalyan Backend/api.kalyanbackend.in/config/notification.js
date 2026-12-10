import admin from "firebase-admin";
import fs from "fs";

const serviceAccount = JSON.parse(fs.readFileSync("./config/firebase-services.json", "utf8"));

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

// Send push notification
function sendPushNotification(message) {
  try {
    const toStringData = (input) => {
      if (!input || typeof input !== "object") return {};
      const out = {};
      for (const [k, v] of Object.entries(input)) {
        out[k] = typeof v === "string" ? v : JSON.stringify(v ?? null);
      }
      return out;
    };

    if (message.token) {
      return admin
        .messaging()
        .send({
          token: message.token,
          data: toStringData(message.data),
          android: {},
          apns: {
            payload: {
              aps: {
                category: message.click_action || "NOTIFICATION_CLICK",
              },
            },
          },
          notification: message.notification || undefined,
        })
        .then((response) => {
          console.log("Successfully sent message:", response);
          return response;
        })
        .catch((error) => {
          console.error("Error sending message:", error.message);
          throw error;
        });
    } else if (Array.isArray(message.tokens) && message.tokens.length > 0) {
      return admin
        .messaging()
        .sendEachForMulticast({
          tokens: message.tokens,
          notification: {
            title: message.notification?.title || "",
            body: message.notification?.body || "",
            image: message.notification?.image || "",
          },
          data: toStringData(message.data),
          android: {
            notification: {
              click_action: message.click_action || "NOTIFICATION_CLICK",
            },
          },
          apns: {
            payload: {
              aps: {
                category: message.click_action || "NOTIFICATION_CLICK",
              },
            },
          },
        })
        .then((response) => {
          console.log("Successfully sent multicast message:", response);
          return response;
        })
        .catch((error) => {
          console.error("Error sending multicast message:", error.message);
          throw error;
        });
    } else {
      console.error("Invalid message format. Must contain either 'token' or 'tokens'.");
      return Promise.reject(new Error("Invalid message format"));
    }
  } catch (error) {
    console.error("Unexpected error in sendPushNotification:", error.message);
    return Promise.reject(error);
  }
}

export default {
  sendPushNotification
};
