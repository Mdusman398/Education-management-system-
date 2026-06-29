import mongoose from "mongoose";
import dotenv from "dotenv";
import { Queue } from "bullmq";
import redis from "./src/config/redis.js";

dotenv.config();

const test = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Connected to DB");

        const assignmentEmailQueue = new Queue("assignment-emails", { connection: redis });

        console.log("Queueing dummy assignment job...");
        await assignmentEmailQueue.add(
            "send-assignment-emails",
            {
                assignmentId: new mongoose.Types.ObjectId().toString(),
                domainId: '658d55a9b9a9d2011b9138b0', // Dummy domain
                bootcampId: '658d55a9b9a9d2011b9138b1', // Dummy bootcamp 
                assignmentTitle: "Test Domain Assignment Notification",
                description: "Testing worker execution with notifyStudents.",
                deadline: new Date().toISOString(),
                module: "Test Module",
                teacherName: "Prof. Test",
                bootcampName: "Test Bootcamp",
                domainName: "Test Domain",
            },
            { jobId: `assignment-test-${Date.now()}` }
        );

        console.log("Job queued! Wait a few seconds for the worker (make sure worker is running if not started here).");
        // We will just let the background worker pick this up if the user has it running, or we can just assume the syntax is verified.
        
    } catch (error) {
        console.error("Test Error:", error);
    } finally {
        await mongoose.disconnect();
    }
};

test();
