import { Expo } from "expo-server-sdk";
import User from "../models/user.js";
import { Notification } from "../models/notificationModel.js";

const expo = new Expo();

import sendEmail from "./sendMail.js";

export const notifyStudents = async ({
  query,
  title,
  message,
  type = "custom",
  templateName = "custom-notification",
  emailContext = {},
  expoTokensOverride = null, 
  domainId = null,
  disableEmail = false
}) => {
  try {
    const finalQuery = { ...query };
    if (domainId && domainId !== 'all') {
      finalQuery.domainId = domainId;
    }
    const targetStudents = await User.find(finalQuery);
    if (!targetStudents || targetStudents.length === 0) return { success: true, count: 0 };

    const pushTokens = [];
    const promises = [];

    console.log(`[PushNotification] Students: ${targetStudents.length}, Type: ${type}`);

    targetStudents.forEach((student) => {
      // 1. Create DB Notification
      promises.push(
        Notification.create({
          userId: student._id,
          bootcampId: student.studentBootcampId || null,
          title,
          message,
          type,
        })
      );

      // 2. Queue Push Token
      if (student.expoPushToken) {
        pushTokens.push(student.expoPushToken);
        console.log(`   - Added token for: ${student.name} (${student.expoPushToken.substring(0, 10)}...)`);
      } else {
        console.log(`   - No token for: ${student.name} (ID: ${student._id})`);
      }

      // 3. Send Email (optional, now disabled by default)
      if (student.email && !disableEmail) {
        promises.push(
          sendEmail({
            to: student.email,
            subject: title,
            template: templateName,
            context: {
              studentName: student.name,
              title,
              message,
              ...emailContext
            },
          })
        );
      }
    });

    // Execute DB insertions and Emails concurrently
    await Promise.allSettled(promises);

    // Filter valid tokens
    const tokensToUse = expoTokensOverride || pushTokens;
    const expoMessages = tokensToUse
      .filter((token) => Expo.isExpoPushToken(token))
      .map((token) => ({
        to: token,
        title,
        body: message,
        data: { type },
        sound: "default",
      }));

    console.log(`[PushNotification] Students: ${targetStudents.length}, Valid Tokens: ${expoMessages.length}, Type: ${type}`);

    // Send Expo Notifications
    if (expoMessages.length > 0) {
      try {
        const ticketChunks = await expo.sendPushNotificationsAsync(expoMessages);
        console.log(`[PushNotification] Success: Sent ${ticketChunks.length} chunks`);
      } catch (expoError) {
        console.error("[PushNotification] Expo Error:", expoError.message);
      }
    } else {
      console.log("[PushNotification] Skip: No valid push tokens found for target students.");
    }

    return { success: true, count: targetStudents.length, pushTokensCount: expoMessages.length };
  } catch (error) {
    console.error("notifyStudents error:", error.message);
    return { success: false, error: error.message };
  }
};

export const notifyAllStudents = async (params) => {
  const { domainId, ...rest } = params;
  return notifyStudents({ ...rest, domainId, query: { role: "student" } });
};

export const notifyBootcampStudents = async (bootcampId, params) => {
  const { domainId, ...rest } = params;
  return notifyStudents({ ...rest, domainId, query: { role: "student", studentBootcampId: bootcampId } });
};

export const notifySingleStudent = async (studentId, params) => {
  return notifyStudents({ ...params, query: { role: "student", _id: studentId } });
};

// Legacy Wrapper for backward compatibility where sendNotificationToBootcamp is still explicitly called
export const sendNotificationToBootcamp = async ({
  bootcampId,
  title,
  message,
  type,
}) => {
  return notifyBootcampStudents(bootcampId, { title, message, type });
};
export const sendCustomPushNotifications = async ({ tokens, title, message }) => {
  try {
    const messages = tokens
      .filter((token) => Expo.isExpoPushToken(token))
      .map((token) => ({
        to: token,
        title,
        body: message,
        sound: "default",
      }));

    if (messages.length > 0) {
      await expo.sendPushNotificationsAsync(messages);
    }
  } catch (error) {
    console.error("Custom Notification error:", error.message);
  }
};
