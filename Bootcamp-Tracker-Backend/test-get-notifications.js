import mongoose from "mongoose";
import dotenv from "dotenv";
import { getNotifications } from "./src/controllers/notificationController.js";

dotenv.config();

const test = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Connected to DB");

        const reqStudent = {
            query: { page: 1, limit: 15 },
            user: { role: 'student', _id: '658d55a9b9a9d2011b9138b0', studentBootcampId: null, lastNotificationCheck: new Date(0) }
        };

        const res = {
            status: function(code) {
                this.statusCode = code;
                return this;
            },
            json: function(data) {
                console.log(`Response Status: ${this.statusCode}`);
                console.log(`Got ${data?.data?.length} notifications`);
                data?.data?.forEach(n => console.log(`- [${n.type}] ${n.title}: ${n.message}`));
            }
        };

        console.log("\nTesting Student with NO bootcamp (should get global announcements):");
        await getNotifications(reqStudent, res);

    } catch (error) {
        console.error("Test Error:", error);
    } finally {
        await mongoose.disconnect();
    }
};

test();
