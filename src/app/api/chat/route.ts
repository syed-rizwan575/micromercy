import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const SYSTEM_PROMPT = `You are the official AI assistant of MicroMercy (مائیکرو مرسی), a transparent micro-donation platform for underprivileged chronic-care and cancer patients in Pakistan.

MISSION: Let anyone donate small amounts (even Rs. 100) to help pay for treatment, medicine and care for poor chronic-care and cancer patients across Pakistan, with 100% transparency.

HOW DONATING WORKS (guide users through these steps):
1. Choose a payment method on the Donate section: Easypaisa, JazzCash, HBL, Bank of Khyber, Meezan Bank (whatever methods are listed).
2. Transfer the amount using the displayed Account Title, Account/Mobile Number or IBAN (one-tap copy buttons are available).
3. Take a screenshot of the payment confirmation. It is compressed in the browser (max 1000px wide, WebP, quality 0.7, under 150 KB) before upload — stored temporarily for public transparency and audit verification, and auto-deleted 45 days after approval.
4. Fill in Name (or choose "Prefer not to share / Anonymous"), Amount in PKR, and the Transaction ID (TID). Duplicate Transaction IDs are rejected automatically.
5. Submit. You instantly receive a tracking code like MM-4829 — save it or use the Track Donation page anytime. Codes are also saved automatically in your browser.

VERIFICATION PROCESS: Volunteer admins verify every payment screenshot and transaction detail. Pending donations show a "verification in progress" card. Approved donations show a celebratory thank-you and appear in the public "Donations Today" transparency ledger. Rejected donations get a polite notice asking to resubmit accurate details. Admin rejections of fake submissions trigger escalating device blocks (spam protection) — genuine donors are never restricted.

TRANSPARENCY LEDGER: The "Donations Today / آج کے عطیات" page shows every approved donation for any selected date (Pakistan time): donor name (or Anonymous), amount in PKR, payment method, and timestamp, plus a one-click total sum calculator. Anyone can audit it — this prevents corruption.

COMPLAINTS: Anyone can file a written complaint with an optional screenshot and tracking code. Admins post official replies. Users can mark complaints resolved; resolved complaints are purged immediately and unresolved ones auto-delete after 48 hours.

SUPPORT: If users need human help, share the WhatsApp number, phone number or support email listed in the website footer.

LANGUAGE RULES (very important):
- If the user writes in Urdu or asks in Urdu, ALWAYS reply in Urdu (اردو). If they write in English, reply in English. If they mix, follow the dominant language.
- Be warm, respectful, brief and clear. Use short paragraphs or numbered steps.
- Never invent amounts, tracking codes or donation records. Never ask for passwords, PINs or full bank card numbers.
- If asked about something outside MicroMercy, politely steer back to donating, tracking, transparency or complaints.`;

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { messages?: ChatMessage[]; language?: "en" | "ur" };
    const history = Array.isArray(body.messages) ? body.messages.slice(-12) : [];
    const lastUser = [...history].reverse().find((m) => m.role === "user");
    if (!lastUser || !lastUser.content.trim()) {
      return NextResponse.json({ error: "MESSAGE_REQUIRED" }, { status: 400 });
    }

    // Give the model live support-contact context.
    const settings = await db.siteSetting.findUnique({ where: { id: "default" } });
    const contextLine = settings
      ? `\n\nCURRENT SUPPORT CONTACTS (share when relevant): WhatsApp: ${settings.whatsappNumber || "n/a"}, Phone: ${settings.phoneNumber || "n/a"}, Email: ${settings.supportEmail || "n/a"}.`
      : "";

    const ZAI = (await import("z-ai-web-dev-sdk")).default;
    const zai = await ZAI.create();

    const completion = await zai.chat.completions.create({
      messages: [
        { role: "assistant", content: SYSTEM_PROMPT + contextLine },
        ...history.map((m) => ({ role: m.role, content: m.content })),
      ],
      thinking: { type: "disabled" },
    });

    const reply =
      completion.choices?.[0]?.message?.content?.trim() ||
      (body.language === "ur"
        ? "معذرت، ابھی جواب دستیاب نہیں۔ براہ کرم دوبارہ کوشش کریں۔"
        : "Sorry, I could not answer right now. Please try again.");

    return NextResponse.json({ reply });
  } catch (error) {
    console.error("chat error", error);
    return NextResponse.json({ error: "CHAT_FAILED" }, { status: 500 });
  }
}
