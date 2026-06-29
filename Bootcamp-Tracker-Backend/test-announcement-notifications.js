import mongoose from "mongoose";
import dotenv from "dotenv";
import { createAnnouncement } from "./src/controllers/announcementController.js";
import { Notification } from "./src/models/notificationModel.js";

dotenv.config();


const test = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Connected to DB");

        // Cleanup previous test notifications
        await Notification.deleteMany({ title: "Test Announcement Notification" });

        const reqTeacher = {
            body: {
                title: 'Test Announcement Notification',
                description: 'Testing if announcements also send emails and push notifications.',
                bootcampId: '658d55a9b9a9d2011b9138b0' // Dummy bootcamp ID
            },
            user: { 
                _id: '658d55a9b9a9d2011b9138b1',
                role: 'teacher',
                name: 'Test Teacher'
            }
        };

        const res = {
            status: function(code) {
                this.statusCode = code;
                return this;
            },
            json: function(data) {
                console.log(`Response Status: ${this.statusCode}`);
                console.log(`Message: ${data.message}`);
            }
        };

        console.log("\nTesting Instructor creating an announcement...");
        await createAnnouncement(reqTeacher, res);
        
        // Wait a few seconds for async notification logic to finish in the background
        console.log("Waiting 3s for background notifications...");
        await new Promise(resolve => setTimeout(resolve, 3000));

    } catch (error) {
        console.error("Test Error:", error);
    } finally {
        await mongoose.disconnect();
    }
};

test();
