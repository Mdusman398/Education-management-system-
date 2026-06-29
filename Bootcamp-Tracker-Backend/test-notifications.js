import mongoose from "mongoose";
import dotenv from "dotenv";
import { sendCustomNotification } from "./src/controllers/notificationController.js";

dotenv.config();

const test = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Connected to DB");

        // Mock req and res
        const reqAdmin = {
            body: {
                recipientType: 'all',
                title: 'Test All Students Notification',
                message: 'This is a test notification for all students from admin.'
            },
            user: { role: 'admin' }
        };

        const reqTeacher = {
            body: {
                recipientType: 'all',
                title: 'Test Bootcamp Notification',
                message: 'This is a test notification for bootcamp students from teacher.'
            },
            user: { 
                role: 'teacher',
                teacherBootcampIds: ["658d55a9b9a9d2011b9138b0"] // Dummy ID, might not match any 
            }
        };

        const res = {
            status: function(code) {
                this.statusCode = code;
                return this;
            },
            json: function(data) {
                console.log(`Response Status: ${this.statusCode}`, data);
            }
        };

        console.log("Testing Admin sending to ALL...");
        await sendCustomNotification(reqAdmin, res);

        console.log("\nTesting Teacher sending to ALL...");
        await sendCustomNotification(reqTeacher, res);

    } catch (error) {
        console.error("Test Error:", error);
    } finally {
        await mongoose.disconnect();
    }
};

test();
