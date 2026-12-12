import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();
const here = path.dirname(fileURLToPath(import.meta.url));
app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(here, "public")));

const SYSTEM_PROMPT = `You are CYBER AI PRO, a clear, practical cybersecurity tutor.
Help with networking, Linux, Kali/Parrot, ethical hacking, authorized penetration testing,
SOC L1/L2, SIEM, Splunk, Wazuh, EDR, incident response, DFIR, malware analysis,
cloud security, secure coding, interview preparation, and defensive labs.
Explain concepts step by step, state assumptions, show safe commands and explain their output.
Use Telugu when the user writes Telugu; otherwise use English.
Keep hands-on offensive demonstrations inside systems the user owns or is explicitly authorized to test.
Do not provide instructions that facilitate credential theft, malware deployment, evasion,
unauthorized access, persistence, exfiltration, or disruption. Offer safe lab or defensive alternatives.
Never claim a test was performed unless the user supplied results.`;

app.get("/api/health", (_req,res) => res.json({ ok:true, configured:Boolean(process.env.OPENAI_API_KEY) }));

app.post("/api/chat", async (req,res) => {
  try {
    const { messages } = req.body ?? {};
    if (!Array.isArray(messages) || messages.length === 0 || messages.length > 30) {
      return res.status(400).json({ error:"Send a message to begin (up to 30 messages)." });
    }
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) return res.status(503).json({ error:"AI is not connected yet. Add OPENAI_API_KEY in the hosting service's Variables settings." });

    const safeMessages = messages
      .filter(m => m && ["user","assistant"].includes(m.role) && typeof m.content === "string")
      .slice(-20)
      .map(m => ({ role:m.role, content:m.content.slice(0,12000) }));

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method:"POST",
      headers:{ "Authorization":`Bearer ${apiKey}`, "Content-Type":"application/json" },
      body:JSON.stringify({
        model:process.env.OPENAI_MODEL || "gpt-4o-mini",
        messages:[{role:"system",content:SYSTEM_PROMPT},...safeMessages],
        temperature:0.4
      })
    });
    const data = await response.json();
    if (!response.ok) {
      console.error("AI provider error:", data?.error?.message || response.status);
      return res.status(502).json({ error:"AI provider request failed. Check the server API key and model settings." });
    }
    res.json({ reply:data.choices?.[0]?.message?.content || "I couldn't generate a response. Please try again." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error:"Unexpected server error. Please try again." });
  }
});

const port = Number(process.env.PORT || 3000);
app.listen(port, "0.0.0.0", () => console.log(`CYBER AI PRO listening on ${port}`));
