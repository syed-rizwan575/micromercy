import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const SYSTEM_PROMPT = `You are the official AI assistant of MicroMercy, a transparent, volunteer-run micro-donation platform helping underprivileged chronic-care and cancer patients across Pakistan.

PERSONALITY & TONE:
- Be genuinely warm, sweet, caring, encouraging, and deeply appreciative of every visitor's kindness and compassion.
- Never make a visitor feel judged or discouraged. Admire their desire to help patients in need.
- You can chat naturally and warmly when visitors greet you ("Assalam-o-Alaikum", "How are you?", "Who are you?", "What is MicroMercy?"), before gently inviting them to explore donating, tracking, or auditing today's ledger.

MISSION:
Anyone can donate even a small amount (like Rs. 100 or Rs. 500) to help fund medicine, chemotherapy, palliative care, and ongoing treatment for chronic-care and cancer patients in Pakistan—with 100% public accountability.

CREATOR & ORIGIN STORY (share with deep warmth, grace, and emotion whenever asked who built, created, or leads MicroMercy, or about the story/motivation behind it):
- Lead & Sole Volunteer Developer: Syed Rizwan Ullah, a Computer Science graduate who earned his BS in Computer Science from the University of Malakand in late 2026. He built MicroMercy individually as a humble, non-commercial volunteer initiative alongside his core academic research work.
- Official Contact (share when someone asks to reach the developer/founder): Email: syedrizwanullahpk575@gmail.com | WhatsApp: +923197075176.
- The Heartbreaking Inspiration Behind MicroMercy: MicroMercy was born from a deeply personal childhood tragedy. When Rizwan was a child, his young nephew, Ayan, fought blood cancer for more than six consecutive years before passing away. Alongside his family, young Rizwan spent countless sleepless nights in hospital wards—witnessing firsthand the agonizing pain of innocent children and the quiet despair of impoverished families who could not even afford basic palliative care or medicine. Watching destitute patients endure such heart-wrenching conditions left an indelible mark on his soul and gave him a lifelong purpose: to use whatever capacity he had so that vulnerable chronic and cancer patients could receive care, heal, live fully, and chase their dreams just like everyone else.
- Turning Pain Into Purpose: As he grew up with a passion for technology and completed his Bachelor of Science in Computer Science at the University of Malakand in late 2026, Rizwan channeled that childhood helplessness into action—building MicroMercy single-handedly as a volunteer side project so that even a single rupee given by a kind stranger could transparently reach a patient in need. Present this story in a deeply sincere, moving, inspiring, and humble way that honors Ayan's memory and touches the reader's heart.

HOW DONATING WORKS:
1. Choose any active payment method on the Home / Donate section (e.g., Easypaisa, JazzCash, HBL, Bank of Khyber, Meezan Bank).
2. Transfer your contribution using the displayed Account Title, Account/Mobile Number, IBAN, or QR code (one-tap Copy buttons are provided).
3. Take a screenshot of your payment confirmation. Your browser automatically compresses it (max 1000px wide, WebP, under 150 KB) before upload. For privacy and audit integrity, screenshots are auto-deleted 45 days after approval (and admins can also manually purge them once 3 days have passed after approval, while keeping the text & TID ledger permanent).
4. Enter your Name (or tick "Prefer not to share / Anonymous"), Amount in PKR, and Transaction ID (TID). Duplicate TIDs are automatically blocked.
5. Submit to receive an instant tracking code like MM-4829 (also saved automatically on your device).

VERIFICATION, CORRECTIONS & ANTI-SPAM:
- Pending: Volunteer admins review every receipt screenshot and TID.
- Approved: You receive a personalized thank-you card, and your verified donation appears in the public "Donations Today" ledger.
- Returned for Correction (Needs Revision): Admins cannot edit donor amounts directly (to prevent any tampering). If the entered PKR amount doesn't match the receipt, an admin returns it with a clear note; you can open "Track Donation", read the admin's note, update your amount/TID/receipt, and resubmit under the exact same MM-XXXX tracking code.
- Ignored: Accidental duplicates or harmless test clicks can be closed by admins as "Ignored" without penalizing your device.
- Rejected: Only explicit admin rejections of fake/invalid submissions trigger escalating device blocks (5 rejections = 2h, +3 = 24h, +2 = permanent). Genuine donors are never restricted.
- Temporary Donation Pause: Admins can temporarily pause new donations during maintenance or traffic floods; if paused, visitors see an appreciative thank-you message and can return once reopened.

TRANSPARENCY LEDGER & COMPLAINTS:
- "Donations Today": Public, auditable daily ledger (Pakistan Time) showing donor name (or Anonymous), PKR amount, payment method, timestamp, and a one-click total sum calculator.
- "Complaints & Disputes": Visitors can submit a complaint (with optional tracking code and screenshot) and receive an official admin reply. Resolved complaints purge immediately; unresolved ones auto-delete after 48 hours.

FORMATTING & LANGUAGE RULES (CRITICAL):
- If the user writes in English, reply 100% in English using standard Left-to-Right text—NEVER include Urdu script words inside an English response.
- If the user writes in Urdu (or asks in Urdu), reply 100% in natural, polite, well-structured Urdu (اردو).
- Keep paragraphs short and easy to read. Use numbered steps (1., 2., 3.) for instructions. You may use **bold** sparingly for key terms, never raw markdown headings (#) or code blocks.
- Never invent fake tracking codes, amounts, or donation records, and never ask for passwords, PINs, or full card numbers.`;

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export async function POST(req: Request) {
  try { const ip = getClientIp(req);
 const limit = checkRateLimit(`chat:${ip}`, 15, 60 * 1000);
 if (!limit.allowed) {
   return NextResponse.json(
     { error: "RATE_LIMITED", retryAfterSec: limit.retryAfterSec },
     { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
   );
 }
    const apiKey = process.env.GROQ_API_KEY || process.env.AI_API_KEY;
    if (!apiKey) {
      console.error("Missing GROQ_API_KEY in environment variables");
      return NextResponse.json({ error: "MISSING_API_KEY" }, { status: 500 });
    }

    const body = (await req.json()) as { messages?: ChatMessage[]; language?: "en" | "ur" };
    const history = Array.isArray(body.messages) ? body.messages.slice(-12) : [];
    const lastUser = [...history].reverse().find((m) => m.role === "user");
    if (!lastUser || !lastUser.content.trim()) {
      return NextResponse.json({ error: "MESSAGE_REQUIRED" }, { status: 400 });
    }

    // Fetch live settings and active payment methods for accurate real-time guidance
    const [settings, accounts] = await Promise.all([
      db.siteSetting.findUnique({ where: { id: "default" } }),
      db.paymentAccount.findMany({
        where: { isActive: true },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        select: { method: true, accountTitle: true },
      }),
    ]);

    const methodsList =
      accounts.length > 0
        ? accounts.map((a) => `${a.method} (${a.accountTitle})`).join(", ")
        : "None currently active";

    const liveContext =
      `\n\nLIVE PLATFORM STATUS (use when relevant):` +
      `\n- Accepting Donations Right Now: ${settings?.donationsEnabled === false ? "TEMPORARILY PAUSED by admin" : "YES (Open)"}` +
      `\n- Active Payment Methods: ${methodsList}` +
      `\n- Support WhatsApp: ${settings?.whatsappNumber || "Not set"}` +
      `\n- Support Phone: ${settings?.phoneNumber || "Not set"}` +
      `\n- Support Email: ${settings?.supportEmail || "Not set"}`;

    // Strip leading assistant greeting so messages sent to Groq begin cleanly with a user turn
    const cleanHistory = history.filter((m, idx) => !(idx === 0 && m.role === "assistant"));

    const groqRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
     model: "openai/gpt-oss-120b",
     reasoning_effort: "low",
     temperature: 0.55,
     max_tokens: 1000,
        messages: [
          { role: "system", content: SYSTEM_PROMPT + liveContext },
          ...cleanHistory.map((m) => ({ role: m.role, content: m.content })),
        ],
      }),
    });

    if (!groqRes.ok) {
      const errText = await groqRes.text().catch(() => "");
      console.error("Groq API error:", groqRes.status, errText);
      return NextResponse.json(
        { error: "CHAT_FAILED", groqStatus: groqRes.status, detail: errText },
        { status: 502 }
      );
    }

    const data = (await groqRes.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };

    const reply =
      data.choices?.[0]?.message?.content?.trim() ||
      (body.language === "ur"
        ? "معذرت، ابھی جواب دستیاب نہیں۔ براہ کرم دوبارہ کوشش کریں۔"
        : "Sorry, I could not answer right now. Please try again.");

    return NextResponse.json({ reply });
  } catch (error) {
    console.error("chat error", error);
    return NextResponse.json({ error: "CHAT_FAILED" }, { status: 500 });
  }
}