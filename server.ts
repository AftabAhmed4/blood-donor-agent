import express, { Request, Response } from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import { 
  Donor, 
  BloodRequest, 
  RequestDonor, 
  Wave, 
  MessageLog, 
  Followup, 
  Hospital, 
  AIQueueEvent 
} from "./src/types";

// Setup server
const app = express();
app.use(express.json());
const PORT = 3000;

// Initialize Google Gen AI client with developer user-agent telemetry.
const ai = process.env.GEMINI_API_KEY ? new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
}) : null;

// ==========================================
// SEED DATA & IN-MEMORY PERSISTENCE
// ==========================================

let hospitals: Hospital[] = [
  { id: "h1", name: "Indus Hospital", area: "Korangi" },
  { id: "h2", name: "JPMC (Jinnah Hospital)", area: "Saddar" },
  { id: "h3", name: "Liaquat National Hospital", area: "Stadium Road" },
  { id: "h4", name: "Aga Khan University Hospital", area: "Stadium Road" },
  { id: "h5", name: "Civil Hospital Karachi", area: "Saddar" }
];

let donors: Donor[] = [
  { id: "d1", name: "Ahmed Raza", phone: "+92 300 1112221", bloodGroup: "O+", area: "Korangi", lastDonation: "2026-02-15", responseRate: 95, successfulDonations: 8 },
  { id: "d2", name: "Ali Khan", phone: "+92 301 2223332", bloodGroup: "O+", area: "Saddar", lastDonation: "2026-01-10", responseRate: 92, successfulDonations: 5 },
  { id: "d3", name: "Usman Shah", phone: "+92 302 3334443", bloodGroup: "O+", area: "Korangi", lastDonation: "2026-05-18", responseRate: 88, successfulDonations: 4 }, // ineligible (<90 days)
  { id: "d4", name: "Farhan Saeed", phone: "+92 303 4445554", bloodGroup: "O+", area: "Gulshan", lastDonation: "2025-11-20", responseRate: 85, successfulDonations: 12 },
  { id: "d5", name: "Yasir Mehmood", phone: "+92 304 5556665", bloodGroup: "O-", area: "Saddar", lastDonation: "2026-02-01", responseRate: 90, successfulDonations: 6 },
  { id: "d6", name: "Bilal Ahmed", phone: "+92 305 6667776", bloodGroup: "O+", area: "Nazimabad", lastDonation: "2026-03-01", responseRate: 78, successfulDonations: 3 },
  { id: "d7", name: "Zaid Hassan", phone: "+92 306 7778887", bloodGroup: "A+", area: "Korangi", lastDonation: "2026-01-25", responseRate: 94, successfulDonations: 7 },
  { id: "d8", name: "Saad Qureshi", phone: "+92 307 8889998", bloodGroup: "O+", area: "Stadium Road", lastDonation: "2025-12-05", responseRate: 89, successfulDonations: 10 },
  { id: "d9", name: "Imran Latif", phone: "+92 308 9990009", bloodGroup: "O+", area: "Clifton", lastDonation: "2026-02-14", responseRate: 71, successfulDonations: 2 }
];

let requests: BloodRequest[] = [
  { id: "123", bloodGroup: "O+", units: 2, hospital: "Indus Hospital", urgency: "High", status: "In Progress", createdAt: "2026-06-07T08:30:00Z", rawText: "Need 2 O+ donors at Indus Hospital urgent" },
  { id: "124", bloodGroup: "B-", units: 1, hospital: "JPMC (Jinnah Hospital)", urgency: "Medium", status: "Completed", createdAt: "2026-06-06T14:20:00Z" }
];

let requestDonors: RequestDonor[] = [
  // Request 123 Wave 1 contacts (Need 2 * 3 = 6 donors)
  { requestId: "123", donorId: "d1", score: 95, status: "accepted", notifiedAt: "2026-06-07T08:31:00Z", respondedAt: "2026-06-07T08:35:00Z", waveNum: 1 },
  { requestId: "123", donorId: "d2", score: 82, status: "pending", notifiedAt: "2026-06-07T08:31:00Z", respondedAt: null, waveNum: 1 },
  { requestId: "123", donorId: "d4", score: 79, status: "declined", notifiedAt: "2026-06-07T08:31:00Z", respondedAt: "2026-06-07T08:42:00Z", waveNum: 1 },
  { requestId: "123", donorId: "d8", score: 76, status: "pending", notifiedAt: "2026-06-07T08:31:00Z", respondedAt: null, waveNum: 1 },
  { requestId: "123", donorId: "d6", score: 68, status: "pending", notifiedAt: "2026-06-07T08:31:00Z", respondedAt: null, waveNum: 1 },
  { requestId: "123", donorId: "d9", score: 61, status: "pending", notifiedAt: "2026-06-07T08:31:00Z", respondedAt: null, waveNum: 1 }
];

let waves: Wave[] = [
  { id: "w123_1", requestId: "123", waveNum: 1, size: 6, status: "active", launchedAt: "2026-06-07T08:31:00Z" }
];

let messages: MessageLog[] = [
  { id: "m1", requestId: "123", donorId: "d1", phone: "+92 300 1112221", direction: "sent", text: "🩸 BLOOD REQUEST\n\nBlood Group: *O+*\nRequired Donors: *2*\n\nHospital:\nIndus Hospital\n\nLocation:\nKorangi, Karachi\n\nPlease respond:\n✅ Accept: http://localhost:3000/accept/123_d1\n❌ Decline: http://localhost:3000/decline/123_d1", timestamp: "2026-06-07T08:31:10Z" },
  { id: "m2", requestId: "123", donorId: "d1", phone: "+92 300 1112221", direction: "received", text: "Accept Link clicked: Confirmed O+ donation.", timestamp: "2026-06-07T08:35:00Z" }
];

let followups: Followup[] = [
  { id: "f1", requestId: "123", donorId: "d1", status: "scheduled", scheduledFor: "2026-06-07T09:35:00Z", sentAt: null }
];

let aiQueueEvents: AIQueueEvent[] = [
  { id: "q1", requestId: "123", title: "Request Received", description: "WhatsApp incoming text parsed successfully by intake agent.", status: "completed", timestamp: "2026-06-07T08:30:15Z" },
  { id: "q2", requestId: "123", title: "Ranking Complete", description: "9 potential O+ donors evaluated and ranked.", status: "completed", timestamp: "2026-06-07T08:30:45Z" },
  { id: "q3", requestId: "123", title: "Wave 1 Sent", description: "Top 6 matching recipients selected (Need x 3 formula) and notifications pushed.", status: "completed", timestamp: "2026-06-07T08:31:00Z" },
  { id: "q4", requestId: "123", title: "Waiting Responses", description: "Listening for donor accept/decline actions via individual links.", status: "active", timestamp: "2026-06-07T08:31:10Z" }
];

// Helper to calculate score
export function calculateDonorScore(donor: Donor, request: BloodRequest, recentWaveRecipientIds: Set<string>): { score: number; details: string } {
  // 1. Check blood group compatibility (strict for simpler matching, standard O-/universal rules)
  let isCompatible = false;
  if (request.bloodGroup === "O+") {
    isCompatible = donor.bloodGroup === "O+" || donor.bloodGroup === "O-";
  } else if (request.bloodGroup === "O-") {
    isCompatible = donor.bloodGroup === "O-";
  } else if (request.bloodGroup === "A+") {
    isCompatible = ["A+", "A-", "O+", "O-"].includes(donor.bloodGroup);
  } else if (request.bloodGroup === "B+") {
    isCompatible = ["B+", "B-", "O+", "O-"].includes(donor.bloodGroup);
  } else if (request.bloodGroup === "AB+") {
    isCompatible = true; // Universal recipient
  } else {
    isCompatible = donor.bloodGroup === request.bloodGroup;
  }

  if (!isCompatible) {
    return { score: 0, details: `Incompatible blood group (${donor.bloodGroup} for ${request.bloodGroup})` };
  }

  // 40% distance (based on hospital vs donor area)
  let distanceScore = 20; // Default mismatch
  const h = hospitals.find(hp => hp.name.toLowerCase().includes(request.hospital.toLowerCase()) || request.hospital.toLowerCase().includes(hp.name.toLowerCase()));
  const hospitalArea = h ? h.area : "Korangi";
  
  if (donor.area.toLowerCase() === hospitalArea.toLowerCase()) {
    distanceScore = 100;
  } else if (
    (donor.area === "Korangi" && hospitalArea === "Saddar") ||
    (donor.area === "Saddar" && hospitalArea === "Korangi")
  ) {
    distanceScore = 50; // moderately far
  } else if (donor.area === "Stadium Road" || donor.area === "Gulshan") {
    distanceScore = 80; // adjacent
  }

  // 25% eligibility (checking 90-day window from current time 2026-06-07)
  let eligibilityScore = 100;
  if (donor.lastDonation) {
    const lastDate = new Date(donor.lastDonation).getTime();
    const currentDate = new Date("2026-06-07").getTime();
    const diffDays = (currentDate - lastDate) / (1000 * 60 * 60 * 24);
    if (diffDays < 90) {
      eligibilityScore = 0; // ineligible
    } else {
      eligibilityScore = Math.min(100, Math.floor(diffDays / 1.5)); // older matches better
    }
  }

  // 20% historic response rate
  const responseRateScore = donor.responseRate;

  // 15% donor fatigue
  let fatigueScore = 100;
  if (recentWaveRecipientIds.has(donor.id)) {
    fatigueScore = 10; // high fatigue if recently messaged
  }

  // Final score weighted summation
  const finalScore = Math.round(
    (distanceScore * 0.40) +
    (eligibilityScore * 0.25) +
    (responseRateScore * 0.20) +
    (fatigueScore * 0.15)
  );

  const explanation = `Dist Match: ${distanceScore}% (${donor.area} → ${hospitalArea}), Eligibility: ${eligibilityScore}% (Last: ${donor.lastDonation || 'Never'}), Response: ${responseRateScore}%, Fatigue: ${fatigueScore}%`;

  return { score: finalScore, details: explanation };
}

// ==========================================
// REST ENDPOINTS
// ==========================================

// Get entire database slice
app.get("/api/state", (req, res) => {
  res.json({
    hospitals,
    donors,
    requests,
    requestDonors,
    waves,
    messages,
    followups,
    aiQueueEvents
  });
});

// Clear simulation state or seed defaults
app.post("/api/state/reset", (req, res) => {
  requests = [
    { id: "123", bloodGroup: "O+", units: 2, hospital: "Indus Hospital", urgency: "High", status: "In Progress", createdAt: "2026-06-07T08:30:00Z", rawText: "Need 2 O+ donors at Indus Hospital urgent" }
  ];
  requestDonors = [
    { requestId: "123", donorId: "d1", score: 95, status: "accepted", notifiedAt: "2026-06-07T08:31:00Z", respondedAt: "2026-06-07T08:35:00Z", waveNum: 1 },
    { requestId: "123", donorId: "d2", score: 82, status: "pending", notifiedAt: "2026-06-07T08:31:00Z", respondedAt: null, waveNum: 1 },
    { requestId: "123", donorId: "d4", score: 79, status: "declined", notifiedAt: "2026-06-07T08:31:00Z", respondedAt: "2026-06-07T08:42:00Z", waveNum: 1 },
    { requestId: "123", donorId: "d8", score: 76, status: "pending", notifiedAt: "2026-06-07T08:31:00Z", respondedAt: null, waveNum: 1 },
    { requestId: "123", donorId: "d6", score: 68, status: "pending", notifiedAt: "2026-06-07T08:31:00Z", respondedAt: null, waveNum: 1 },
    { requestId: "123", donorId: "d9", score: 61, status: "pending", notifiedAt: "2026-06-07T08:31:00Z", respondedAt: null, waveNum: 1 }
  ];
  waves = [
    { id: "w123_1", requestId: "123", waveNum: 1, size: 6, status: "active", launchedAt: "2026-06-07T08:31:00Z" }
  ];
  messages = [
    { id: "m1", requestId: "123", donorId: "d1", phone: "+92 300 1112221", direction: "sent", text: "🩸 BLOOD REQUEST\n\nBlood Group: *O+*\nRequired Donors: *2*\n\nHospital:\nIndus Hospital\n\nLocation:\nKorangi, Karachi\n\nPlease respond:\n✅ Accept: http://localhost:3000/accept/123_d1\n❌ Decline: http://localhost:3000/decline/123_d1", timestamp: "2026-06-07T08:31:10Z" }
  ];
  followups = [
    { id: "f1", requestId: "123", donorId: "d1", status: "scheduled", scheduledFor: "2026-06-07T09:35:00Z", sentAt: null }
  ];
  aiQueueEvents = [
    { id: "q1", requestId: "123", title: "Request Received", description: "WhatsApp incoming text parsed successfully by intake agent.", status: "completed", timestamp: "2026-06-07T08:30:15Z" },
    { id: "q2", requestId: "123", title: "Ranking Complete", description: "9 potential O+ donors evaluated and ranked.", status: "completed", timestamp: "2026-06-07T08:30:45Z" },
    { id: "q3", requestId: "123", title: "Wave 1 Sent", description: "Top 6 matching recipients selected (Need x 3 formula) and notifications pushed.", status: "completed", timestamp: "2026-06-07T08:31:00Z" },
    { id: "q4", requestId: "123", title: "Waiting Responses", description: "Listening for donor accept/decline actions via individual links.", status: "active", timestamp: "2026-06-07T08:31:10Z" }
  ];
  res.json({ success: true, message: "State reset to seed defaults." });
});

// Create Donor API
app.post("/api/donors", (req, res) => {
  const { name, phone, bloodGroup, area, lastDonation, responseRate } = req.body;
  const newDonor: Donor = {
    id: "d_" + Date.now(),
    name: name || "Anonymous",
    phone: phone || "+92 300 0000000",
    bloodGroup: bloodGroup || "O+",
    area: area || "Korangi",
    lastDonation: lastDonation || "",
    responseRate: Number(responseRate) || 85,
    successfulDonations: 0
  };
  donors.push(newDonor);
  res.json({ success: true, donor: newDonor });
});

// Intake Agent API: Extract request elements using Google GenAI SDK or custom regex fallback
app.post("/api/request/intake", async (req, res) => {
  const { text } = req.body;
  if (!text) {
    return res.status(400).json({ error: "Text prompt is required" });
  }

  let blood_group = "O+";
  let units = 2;
  let hospital = "Indus Hospital";
  let urgency: 'Low' | 'Medium' | 'High' = "High";
  let aiExtracted = false;

  if (ai) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `Analyze this Pakistani hospital blood request and extract: blood group (e.g. O+, B-, A+), number of units needed, the target hospital name, and urgency ('Low', 'Medium', 'High').
        
        Request message: "${text}"`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              blood_group: { type: Type.STRING, description: "Extracted standard blood group format, e.g. O+, B-, AB+, A-" },
              units: { type: Type.INTEGER, description: "Number of units or donors needed. Default to 1 if not specified" },
              hospital: { type: Type.STRING, description: "Target hospital name in Karachi, e.g. Indus, JPMC, Civil, Aga Khan" },
              urgency: { type: Type.STRING, description: "Urgency based on keywords like urgent, emergency, bleeding: High, Medium, or Low" }
            },
            required: ["blood_group", "units", "hospital", "urgency"]
          }
        }
      });
      
      const parsed = JSON.parse(response.text || "{}");
      if (parsed.blood_group) blood_group = parsed.blood_group.toUpperCase();
      if (parsed.units) units = Number(parsed.units);
      if (parsed.hospital) hospital = parsed.hospital;
      if (parsed.urgency && ["Low", "Medium", "High"].includes(parsed.urgency)) {
        urgency = parsed.urgency;
      }
      aiExtracted = true;
    } catch (e: any) {
      console.error("Gemini Intake extraction failed, using heuristic fallback:", e.message);
    }
  }

  // Double robust heuristic fallback when AI is unconfigured or errors
  if (!aiExtracted) {
    const textLower = text.toLowerCase();
    
    // Blood Group
    const bgMatch = text.match(/(A|B|AB|O)[\s]*(\+|\-)/i);
    if (bgMatch) {
      blood_group = (bgMatch[1] + bgMatch[2]).toUpperCase();
    }

    // Units
    const unitMatch = textLower.match(/(\d+)[\s]*(units|donors|people|packs)/);
    if (unitMatch) {
      units = parseInt(unitMatch[1]);
    } else {
      const numMatch = textLower.match(/\b(one|two|three|four)\b/);
      if (numMatch) {
        const mapping: Record<string, number> = { one: 1, two: 2, three: 3, four: 4 };
        units = mapping[numMatch[1]];
      }
    }

    // Hospital
    if (textLower.includes("indus")) {
      hospital = "Indus Hospital";
    } else if (textLower.includes("jpmc") || textLower.includes("jinnah")) {
      hospital = "JPMC (Jinnah Hospital)";
    } else if (textLower.includes("liaquat") || textLower.includes("lnh")) {
      hospital = "Liaquat National Hospital";
    } else if (textLower.includes("civil")) {
      hospital = "Civil Hospital Karachi";
    } else if (textLower.includes("aga khan") || textLower.includes("akh")) {
      hospital = "Aga Khan University Hospital";
    }

    // Urgency
    if (textLower.includes("urgent") || textLower.includes("emergency") || textLower.includes("critical") || textLower.includes("immediately")) {
      urgency = "High";
    } else {
      urgency = "Medium";
    }
  }

  // Create blood request ID
  const requestId = "req_" + Date.now();
  const newRequest: BloodRequest = {
    id: requestId,
    bloodGroup: blood_group,
    units,
    hospital,
    urgency,
    status: "In Progress",
    createdAt: new Date().toISOString(),
    rawText: text
  };

  requests.unshift(newRequest);

  // Initialize AI pipeline logs
  aiQueueEvents.unshift({
    id: "q_intake_" + requestId,
    requestId: requestId,
    title: "Request Received",
    description: `Parsed successfully: Need ${units} units of ${blood_group} at ${hospital} (Intake: ${aiExtracted ? 'Gemini AI' : 'Heuristic'}).`,
    status: "completed",
    timestamp: new Date().toISOString()
  });

  // Execute ranking automations immediately
  const recentWaveRecipientIds = new Set(requestDonors.map(rd => rd.donorId));
  const rankedDonors = donors
    .map(donor => {
      const matchDetails = calculateDonorScore(donor, newRequest, recentWaveRecipientIds);
      return {
        donor,
        score: matchDetails.score,
        details: matchDetails.details
      };
    })
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score);

  aiQueueEvents.unshift({
    id: "q_rank_" + requestId,
    requestId: requestId,
    title: "Ranking Complete",
    description: `Evaluated ${donors.length} donors. Found ${rankedDonors.length} compatible with weighted algorithm score.`,
    status: "completed",
    timestamp: new Date().toISOString()
  });

  // Trigger Wave 1 sent directly (Wave size: Need × 3)
  const waveSize = units * 3;
  const targetedDonors = rankedDonors.slice(0, waveSize);

  // Save targets to requested donors
  targetedDonors.forEach((item, idx) => {
    requestDonors.push({
      requestId: requestId,
      donorId: item.donor.id,
      score: item.score,
      status: "pending",
      notifiedAt: new Date().toISOString(),
      respondedAt: null,
      waveNum: 1
    });

    // Add Simulated SMS outgoing logged
    messages.push({
      id: `msg_auto_${requestId}_${item.donor.id}`,
      requestId: requestId,
      donorId: item.donor.id,
      phone: item.donor.phone,
      direction: "sent",
      text: `🩸 BLOOD REQUEST\n\nBlood Group: *${blood_group}*\nRequired Donors: *${units}*\n\nHospital:\n${hospital}\n\nLocation:\nKarachi, PK\n\nPlease respond:\n✅ Accept: http://localhost:3000/accept/${requestId}_${item.donor.id}\n❌ Decline: http://localhost:3000/decline/${requestId}_${item.donor.id}`,
      timestamp: new Date().toISOString()
    });
  });

  // Save wave registry
  const waveId = `w_${requestId}_1`;
  waves.push({
    id: waveId,
    requestId: requestId,
    waveNum: 1,
    size: waveSize,
    status: "active",
    launchedAt: new Date().toISOString()
  });

  aiQueueEvents.unshift({
    id: "q_wave_" + requestId,
    requestId: requestId,
    title: "Wave 1 Sent",
    description: `Launched outreach message to ${targetedDonors.length} primary candidates. Waiting for links confirmation.`,
    status: "active",
    timestamp: new Date().toISOString()
  });

  res.json({
    success: true,
    request: newRequest,
    waveSize,
    targetsContactedCount: targetedDonors.length,
    rankedList: rankedDonors.slice(0, 10).map(item => ({
      name: item.donor.name,
      score: item.score,
      details: item.details
    }))
  });
});

// Launch manual Wave triggers (e.g. Wave 2 if Wave 1 exhausts)
app.post("/api/request/:id/launch-wave", (req, res) => {
  const requestId = req.params.id;
  const reqObj = requests.find(r => r.id === requestId);
  if (!reqObj) {
    return res.status(404).json({ error: "Request not found" });
  }

  // Find wave number
  const requestWaves = waves.filter(w => w.requestId === requestId);
  const nextWaveNum = requestWaves.length + 1;

  // Already contacted donor IDs
  const contactedIds = new Set(requestDonors.filter(rd => rd.requestId === requestId).map(rd => rd.donorId));
  const recentWaveRecipientIds = new Set(requestDonors.map(rd => rd.donorId));

  // Rank again with exclusion of already contacted ones
  const rankedDonors = donors
    .map(donor => {
      const matchDetails = calculateDonorScore(donor, reqObj, recentWaveRecipientIds);
      return {
        donor,
        score: matchDetails.score,
        details: matchDetails.details
      };
    })
    .filter(item => item.score > 0 && !contactedIds.has(item.donor.id))
    .sort((a, b) => b.score - a.score);

  const waveSize = reqObj.units * 3;
  const targetedDonors = rankedDonors.slice(0, waveSize);

  if (targetedDonors.length === 0) {
    return res.status(400).json({ error: "No more compatible/uncontacted donors found to send waves!" });
  }

  // Register in database
  targetedDonors.forEach(item => {
    requestDonors.push({
      requestId,
      donorId: item.donor.id,
      score: item.score,
      status: "pending",
      notifiedAt: new Date().toISOString(),
      respondedAt: null,
      waveNum: nextWaveNum
    });

    messages.push({
      id: `msg_auto_${requestId}_W${nextWaveNum}_${item.donor.id}`,
      requestId: requestId,
      donorId: item.donor.id,
      phone: item.donor.phone,
      direction: "sent",
      text: `🩸 BLOOD REQUEST (WAVE ${nextWaveNum})\n\nBlood Group: *${reqObj.bloodGroup}*\nRequired Donors: *${reqObj.units}*\n\nHospital:\n${reqObj.hospital}\n\nLocation:\nKarachi, PK\n\nPlease respond:\n✅ Accept: http://localhost:3000/accept/${requestId}_${item.donor.id}\n❌ Decline: http://localhost:3000/decline/${requestId}_${item.donor.id}`,
      timestamp: new Date().toISOString()
    });
  });

  waves.push({
    id: `w_${requestId}_${nextWaveNum}`,
    requestId,
    waveNum: nextWaveNum,
    size: waveSize,
    status: "active",
    launchedAt: new Date().toISOString()
  });

  // Add event
  aiQueueEvents.unshift({
    id: `q_wave_${requestId}_w${nextWaveNum}`,
    requestId,
    title: `Wave ${nextWaveNum} Launched`,
    description: `Rolled over next donor pool due to remaining needs. Sent to ${targetedDonors.length} fresh contacts.`,
    status: "active",
    timestamp: new Date().toISOString()
  });

  res.json({ success: true, waveNum: nextWaveNum, count: targetedDonors.length });
});

// Simulate direct Link Clicks (Accept/Decline Page action triggers)
app.post("/api/donor-interaction", (req, res) => {
  const { requestId, donorId, action } = req.body; // action = 'accept' | 'decline'
  
  const rd = requestDonors.find(r => r.requestId === requestId && r.donorId === donorId);
  if (!rd) {
    return res.status(404).json({ error: "Donor request mapping not found" });
  }

  const donor = donors.find(d => d.id === donorId);
  const request = requests.find(r => r.id === requestId);

  if (action === "accept") {
    rd.status = "accepted";
    rd.respondedAt = new Date().toISOString();
    
    if (donor) {
      donor.successfulDonations += 1;
      // Boost response rate slightly upon success
      donor.responseRate = Math.min(100, donor.responseRate + 2);
    }

    // Capture incoming message record simulation
    messages.push({
      id: `m_received_${Date.now()}`,
      requestId,
      donorId,
      phone: donor?.phone || "+92 300 1111111",
      direction: "received",
      text: `[Accept URL confirm clicked]: Confirmed O+ donation accept by ${donor?.name || 'Donor'}.`,
      timestamp: new Date().toISOString()
    });

    // Schedule automated followup 1 hour later (registered in logs)
    const followupId = `f_${requestId}_${donorId}`;
    if (!followups.some(f => f.id === followupId)) {
      followups.push({
        id: followupId,
        requestId,
        donorId,
        status: "scheduled",
        scheduledFor: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
        sentAt: null
      });
    }

    // Auto complete check
    const acceptedCount = requestDonors.filter(r => r.requestId === requestId && r.status === "accepted").length;
    if (request && acceptedCount >= request.units) {
      request.status = "Completed";
      
      // Update AI Log
      aiQueueEvents.unshift({
        id: `q_comp_${requestId}`,
        requestId,
        title: "Waiting Responses Complete",
        description: `Successfully locked all ${request.units} blood donors needed. Mission closed.`,
        status: "completed",
        timestamp: new Date().toISOString()
      });
    }

    res.json({ success: true, message: "Accepted successfully." });
  } else {
    rd.status = "declined";
    rd.respondedAt = new Date().toISOString();

    if (donor) {
      donor.responseRate = Math.max(0, donor.responseRate - 5); // decline drops response rate slightly
    }

    messages.push({
      id: `m_received_${Date.now()}`,
      requestId,
      donorId,
      phone: donor?.phone || "+92 300 1111111",
      direction: "received",
      text: `[Decline URL click]: Declined request invitation.`,
      timestamp: new Date().toISOString()
    });

    res.json({ success: true, message: "Declined logged." });
  }
});

// Trigger 1-Hour Automated Followup (SMS)
app.post("/api/followup/:id/trigger", (req, res) => {
  const fId = req.params.id;
  const followup = followups.find(f => f.id === fId);
  if (!followup) {
    return res.status(404).json({ error: "Follow-up schedule not found" });
  }

  const donor = donors.find(d => d.id === followup.donorId);
  followup.status = "sent";
  followup.sentAt = new Date().toISOString();

  // Outgoing Followup Question simulation
  messages.push({
    id: `m_followup_${fId}_q`,
    requestId: followup.requestId,
    donorId: followup.donorId,
    phone: donor?.phone || "+923000000",
    direction: "sent",
    text: `🩸 BLOOD SYSTEM FOLLOW-UP\n\nHope you are doing fine! Have you completed your scheduled donation at the hospital?\n\n✅ Yes, completed\n❌ Unable to donate`,
    timestamp: new Date().toISOString()
  });

  res.json({ success: true, followup });
});

// Simulate Donor completing follow-up via WhatsApp click
app.post("/api/followup/:id/respond", (req, res) => {
  const fId = req.params.id;
  const { responseValue } = req.body; // 'yes' or 'unable'
  const followup = followups.find(f => f.id === fId);
  if (!followup) {
    return res.status(404).json({ error: "Follow-up schedule not found" });
  }

  const donor = donors.find(d => d.id === followup.donorId);
  
  if (responseValue === "yes") {
    followup.status = "completed_yes";
    if (donor) {
      donor.lastDonation = "2026-06-07"; // Update eligibility!
      donor.successfulDonations += 1;
    }
  } else {
    followup.status = "completed_unable";
  }

  messages.push({
    id: `m_followup_resp_${fId}_resp`,
    requestId: followup.requestId,
    donorId: followup.donorId,
    phone: donor?.phone || "+923000000",
    direction: "received",
    text: responseValue === "yes" ? "✅ Completed donation successfully." : "❌ Unable to complete.",
    timestamp: new Date().toISOString()
  });

  res.json({ success: true, followup });
});

// ==========================================
// MOUNT VITE DEVELOPMENT / PRODUCTION MIDDLEWARES
// ==========================================

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express custom server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
