import express from "express";
import { createServer } from "http";
import fs from "fs";
import path from "path";

const app = express();
const httpServer = createServer(app);

app.use(express.json());

// ================= LOAD COLLEGE DATA =================
const dataPath = path.join(process.cwd(), "college_data.json");

let collegeData: any = {};

if (fs.existsSync(dataPath)) {
  const rawData = fs.readFileSync(dataPath, "utf-8");
  collegeData = JSON.parse(rawData);
  console.log("✅ college_data.json loaded successfully");
} else {
  console.error("❌ college_data.json NOT FOUND");
}

// ================= MEMORY STORE =================
let lastSelectedCollege: string | null = null;

// ================= CHAT API =================
app.post("/api/chat", (req, res) => {
  try {
    const { message } = req.body;

    if (!message || typeof message !== "string") {
      return res.json({ response: "Please enter a valid question." });
    }

    const userMessage = message.toLowerCase();

    let selectedCollege: any = null;
    let selectedCollegeName: string | null = null;

    // 🔍 Detect college from message
    for (const key of Object.keys(collegeData)) {
      if (userMessage.includes(key.toLowerCase())) {
        selectedCollege = collegeData[key];
        selectedCollegeName = key;
        lastSelectedCollege = key;
        break;
      }
    }

    // 🧠 Use memory if college not mentioned
    if (!selectedCollege && lastSelectedCollege) {
      selectedCollege = collegeData[lastSelectedCollege];
      selectedCollegeName = lastSelectedCollege;
    }

    // If still not found
    if (!selectedCollege) {
      return res.json({
        response: "Please mention the college name so I can assist you."
      });
    }

    // ================= COURSES =================
    if (userMessage.includes("course") || userMessage.includes("branch")) {
      return res.json({
        response: `Courses offered at ${selectedCollegeName}:\n${selectedCollege.courses.join(", ")}`
      });
    }

    // ================= FEES =================
    if (userMessage.includes("fee") || userMessage.includes("cost")) {
      const fees = selectedCollege.fees || {};
      const feeText = Object.entries(fees)
        .map(([branch, amount]) => `${branch}: ${amount}`)
        .join("\n");

      return res.json({
        response: `Fee Structure for ${selectedCollegeName}:\n${feeText}`
      });
    }

    // ================= PLACEMENTS =================
    if (
      userMessage.includes("placement") ||
      userMessage.includes("salary") ||
      userMessage.includes("package")
    ) {
      const placements = selectedCollege.placements || {};

      return res.json({
        response:
          `Placement Percentage: ${placements.percentage}\n` +
          `Average Package: ${placements.average_package}\n` +
          `Highest Package: ${placements.highest_package}\n` +
          `Top Recruiters: ${placements.top_companies.join(", ")}`
      });
    }

    // ================= ADMISSION =================
    if (userMessage.includes("admission") || userMessage.includes("apply")) {
      return res.json({
        response: `Admission Process at ${selectedCollegeName}:\n${selectedCollege.admission}`
      });
    }

    // ================= ELIGIBILITY =================
    if (userMessage.includes("eligibility")) {
      return res.json({
        response: `Eligibility Criteria:\n${selectedCollege.eligibility}`
      });
    }

    // ================= LOCATION =================
    if (
      userMessage.includes("location") ||
      userMessage.includes("where") ||
      userMessage.includes("address")
    ) {
      return res.json({
        response:
          `Location: ${selectedCollege.location}\n` +
          `Contact: ${selectedCollege.contact}`
      });
    }

    // ================= WEBSITE =================
    if (userMessage.includes("website")) {
      return res.json({
        response: `Official Website:\n${selectedCollege.website}`
      });
    }

    // ================= HOSTEL =================
    if (userMessage.includes("hostel")) {
      const hostel = selectedCollege.hostel_fee || {};
      const hostelText = Object.entries(hostel)
        .map(([type, fee]) => `${type}: ${fee}`)
        .join("\n");

      return res.json({
        response: `Hostel Fee Details:\n${hostelText}`
      });
    }

    return res.json({
      response: `I found ${selectedCollegeName}. Please ask about courses, fees, placements, admission, hostel, or location.`
    });

  } catch (error) {
    console.error("API Error:", error);
    return res.status(500).json({ response: "Internal Server Error" });
  }
});

// ================= START SERVER =================
const PORT = process.env.PORT ? parseInt(process.env.PORT) : 5002;

httpServer.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
