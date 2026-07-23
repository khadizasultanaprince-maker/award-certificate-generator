import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));

// Persistent JSON file storage for certificates
const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "certificates.json");

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

if (!fs.existsSync(DATA_FILE)) {
  // Seed with initial sample record matching user's image reference!
  const defaultCertificates = [
    {
      id: "cert_sample_1",
      name: "তানভীর আহমেদ",
      className: "সপ্তম",
      roll: "১২",
      groupOrSubject: "চ্যাম্পিয়ন দল",
      position: "প্রথম",
      eventName: "স্টার কুইজ প্রোগ্রাম ২০২৪",
      institutionName: "বর্ণমালা স্কুল অ্যান্ড কলেজ",
      institutionMotto: "শিক্ষাই আলো, শিক্ষাই ভবিষ্যৎ",
      congratulationNote: "তোমার এই অর্জন অব্যাহত থাকুক, এই কামনায় রইলো অনেক শুভেচ্ছা ও ভালোবাসা।",
      presidentName: "সভাপতি",
      principalName: "অধ্যক্ষ",
      sketchStyle: "pencil",
      originalImage: "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&q=80&w=400",
      sketchImage: "", // Will render client canvas or generated filter
      createdAt: new Date().toISOString(),
      likes: 12,
    }
  ];
  fs.writeFileSync(DATA_FILE, JSON.stringify(defaultCertificates, null, 2), "utf-8");
}

function getCertificates() {
  try {
    const raw = fs.readFileSync(DATA_FILE, "utf-8");
    return JSON.parse(raw);
  } catch (err) {
    console.error("Error reading certificates:", err);
    return [];
  }
}

function saveCertificates(certs: any[]) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(certs, null, 2), "utf-8");
  } catch (err) {
    console.error("Error saving certificates:", err);
  }
}

// API Routes
app.get("/api/proxy-image", async (req, res) => {
  const imageUrl = req.query.url as string;
  if (!imageUrl) {
    return res.status(400).send("No image URL provided");
  }
  try {
    const response = await fetch(imageUrl);
    if (!response.ok) {
      return res.status(500).send("Failed to fetch remote image");
    }
    const arrayBuffer = await response.arrayBuffer();
    const contentType = response.headers.get("content-type") || "image/jpeg";
    res.setHeader("Content-Type", contentType);
    res.setHeader("Cache-Control", "public, max-age=86400");
    res.send(Buffer.from(arrayBuffer));
  } catch (err) {
    console.error("Proxy image error:", err);
    res.status(500).send("Error proxying image");
  }
});

app.get("/api/certificates", (req, res) => {
  const certs = getCertificates();
  res.json({ status: "success", data: certs });
});

app.post("/api/certificates", (req, res) => {
  const {
    name,
    className,
    roll,
    groupOrSubject,
    position,
    eventName,
    institutionName,
    institutionMotto,
    congratulationNote,
    presidentName,
    principalName,
    sketchStyle,
    originalImage,
    sketchImage,
    renderedCardDataUrl
  } = req.body;

  if (!name || !className || !roll || !position) {
    return res.status(400).json({ error: "Missing required fields (name, className, roll, position)" });
  }

  const certs = getCertificates();
  const newCert = {
    id: "cert_" + Date.now() + "_" + Math.random().toString(36).substr(2, 5),
    name,
    className,
    roll,
    groupOrSubject: groupOrSubject || "সাধারণ",
    position,
    eventName: eventName || "বার্ষিক পুরস্কার বিতরণী",
    institutionName: institutionName || "বর্ণমালা স্কুল অ্যান্ড কলেজ",
    institutionMotto: institutionMotto || "শিক্ষাই আলো, শিক্ষাই ভবিষ্যৎ",
    congratulationNote: congratulationNote || "তোমার এই অর্জন অব্যাহত থাকুক, এই কামনায় রইলো অনেক শুভেচ্ছা ও ভালোবাসা।",
    presidentName: presidentName || "সভাপতি",
    principalName: principalName || "অধ্যক্ষ",
    sketchStyle: sketchStyle || "pencil",
    originalImage: originalImage || "",
    sketchImage: sketchImage || "",
    renderedCardDataUrl: renderedCardDataUrl || "",
    createdAt: new Date().toISOString(),
    likes: 0
  };

  certs.unshift(newCert);
  saveCertificates(certs);

  res.json({ status: "success", certificate: newCert });
});

app.delete("/api/certificates/:id", (req, res) => {
  const { id } = req.params;
  let certs = getCertificates();
  certs = certs.filter((c: any) => c.id !== id);
  saveCertificates(certs);
  res.json({ status: "success", message: "Certificate deleted" });
});

app.post("/api/certificates/:id/like", (req, res) => {
  const { id } = req.params;
  const certs = getCertificates();
  const cert = certs.find((c: any) => c.id === id);
  if (cert) {
    cert.likes = (cert.likes || 0) + 1;
    saveCertificates(certs);
    res.json({ status: "success", likes: cert.likes });
  } else {
    res.status(404).json({ error: "Certificate not found" });
  }
});

// Gemini AI Sketch Enhancement Route
app.post("/api/convert-sketch", async (req, res) => {
  const { imageBase64, promptText } = req.body;

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "GEMINI_API_KEY is not configured" });
  }

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        }
      }
    });

    const cleanBase64 = imageBase64.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, "");

    // Call Gemini to transform or enhance sketch description / line art instructions
    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: [
        {
          inlineData: {
            mimeType: "image/jpeg",
            data: cleanBase64,
          },
        },
        {
          text: promptText || "Analyze this portrait photo and generate a artistic Bengali praise poem and character outline for an achievement award certificate."
        }
      ]
    });

    res.json({
      status: "success",
      analysis: response.text,
    });
  } catch (err: any) {
    console.error("Gemini API error:", err);
    res.status(500).json({ error: err.message || "Failed to process image with AI" });
  }
});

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
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
