import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import dns from "node:dns";
import connectDB from "../src/config/db.js";
import User from "../src/models/user.js";
import { Class } from "../src/models/classModel.js";

dns.setServers(["1.1.1.1", "8.8.8.8"]);
dotenv.config();

async function seed() {
	try {
		await connectDB();

		// Admin
		const adminEmail = "admin@edusphere.com";
		const adminPassword = "password123";
		let admin = await User.findOne({ email: adminEmail });
		if (!admin) {
			const hashed = await bcrypt.hash(adminPassword, 10);
			admin = await User.create({
				name: "Super Admin",
				email: adminEmail,
				password: hashed,
				role: "admin",
				rollNo: 1,
			});
			console.log("Created admin:", adminEmail);
		} else {
			console.log("Admin already exists:", adminEmail);
		}

		// Teacher
		const teacherEmail = "teacher@edusphere.com";
		const teacherPassword = "password123";
		let teacher = await User.findOne({ email: teacherEmail });
		if (!teacher) {
			const hashed = await bcrypt.hash(teacherPassword, 10);
			teacher = await User.create({
				name: "Demo Teacher",
				email: teacherEmail,
				password: hashed,
				role: "teacher",
				rollNo: 2,
                qualification: "Masters in Education",
                salary: 50000
			});
			console.log("Created teacher:", teacherEmail);
		} else {
			console.log("Teacher already exists:", teacherEmail);
		}

		// Class
		const className = "Grade 10";
		let schoolClass = await Class.findOne({ name: className });
		if (!schoolClass) {
			schoolClass = await Class.create({ 
                name: className, 
                capacity: 30,
                description: "Tenth grade standard",
                classTeacher: teacher._id
            });
			console.log("Created class:", className);
		} else {
			console.log("Class already exists:", className);
		}

		// Student
		const studentEmail = "student@edusphere.com";
		const studentPassword = "password123";
		let student = await User.findOne({ email: studentEmail });
		if (!student) {
			const hashed = await bcrypt.hash(studentPassword, 10);
			student = await User.create({
				name: "Demo Student",
				email: studentEmail,
				password: hashed,
				role: "student",
				rollNo: 101,
                classId: schoolClass._id,
				studentStatus: "enrolled",
                admissionNumber: "ADM-2024-001"
			});
			console.log("Created student:", studentEmail);
		} else {
			console.log("Student already exists:", studentEmail);
		}

		console.log("Seeding complete.");
		process.exit(0);
	} catch (err) {
		console.error("Seed error:", err);
		process.exit(1);
	}
}

seed();
