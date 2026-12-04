"use client";

import * as React from "react";

export type Lang = "en" | "ur";

type Dict = Record<string, string>;

const en: Dict = {
  // Navigation
  "nav.home": "Home",
  "nav.track": "Track Donation",
  "nav.transparency": "Donations Today",
  "nav.complaints": "Complaints",
  "nav.admin": "Admin",
  "nav.menu": "Menu",
  "nav.close": "Close menu",

  // Brand
  "brand.name": "MicroMercy",
  "brand.tagline": "Transparent micro-donations for chronic-care & cancer patients in Pakistan",

  // Hero
  "hero.phrase1": "A small rupee from you can save a child's tomorrow",
  "hero.phrase2": "Your one rupee can become someone's medicine",
  "hero.phrase3": "Give a little, save a life — every rupee is accounted for",
  "hero.phrase4": "100% transparent. Every donation verified, every rupee audited.",
  "hero.cta": "Donate Now",
  "hero.secondary": "See Today's Ledger",
  "hero.slideAlt": "MicroMercy campaign photo",

  // Donate flow
  "donate.title": "Donate a Small Amount, Save a Life",
  "donate.subtitle":
    "Choose a payment method, transfer any amount, and upload your payment screenshot. Our team verifies every donation.",
  "donate.step1": "Step 1 — Choose a payment method",
  "donate.step2": "Step 2 — Transfer & upload your receipt",
  "donate.accountTitle": "Account Title",
  "donate.accountNumber": "Account / Mobile Number",
  "donate.iban": "IBAN",
  "donate.instructions": "Instructions",
  "donate.copy": "Copy",
  "donate.copied": "Copied!",
  "donate.back": "Change method",
  "donate.receiptTitle": "Upload Payment Screenshot",
  "donate.receiptExplain":
    "Your screenshot is stored temporarily for public transparency and audit verification. It is compressed in your browser before upload and auto-deleted 45 days after approval.",
  "donate.chooseImage": "Choose screenshot",
  "donate.orDrop": "or drag & drop",
  "donate.compressing": "Compressing…",
  "donate.compressed": "Compressed in your browser",
  "donate.receiptRequired": "Please upload your payment screenshot.",
  "donate.name": "Your Name",
  "donate.namePh": "e.g. Ahmed Khan",
  "donate.anonymous": "Prefer not to share / Anonymous",
  "donate.amount": "Amount (PKR)",
  "donate.amountPh": "e.g. 500",
  "donate.tid": "Transaction ID (TID)",
  "donate.tidPh": "e.g. TXN-123456789",
  "donate.tidHelp": "Enter the transaction reference from your payment app or bank slip.",
  "donate.submit": "Submit Donation for Verification",
  "donate.submitting": "Submitting…",
  "donate.error": "Something went wrong. Please try again.",
  "donate.dupTid":
    "This Transaction ID has already been submitted. Please check your transaction details and enter the correct TID.",
  "donate.blocked":
    "Too many invalid submissions from this device. You can submit again in",
  "donate.blockedPerm":
    "This device is permanently blocked from submitting donations due to repeated invalid submissions. Please contact support if you believe this is a mistake.",
  "donate.pausedTitle": "We Truly Admire Your Generous Spirit",
  "donate.pausedBody":
    "Thank you from the bottom of our hearts for coming forward to help a patient in need — your kindness and willingness to give mean everything to us. New donation submissions are temporarily paused by our admin team for verification and maintenance. Please do not be discouraged; check back shortly once the team reopens donations.",
  "donate.pausedBack": "Back to payment methods",
  "donate.successTitle": "Thank you for your generosity!",
  "donate.successBody":
    "Your donation has been received and is now awaiting verification by our admin team. Save your tracking code — you can use it anytime to check your donation status.",
  "donate.yourCode": "Your tracking code",
  "donate.successNote":
    "An admin is verifying your donation. Verified donations appear in the public transparency ledger.",
  "donate.trackIt": "Track this donation",
  "donate.donateAgain": "Donate again",
  "donate.loadingMethods": "Loading payment methods…",
  "donate.noMethods": "No payment methods are available right now. Please try again later.",
  "donate.invalidAmount": "Please enter a valid amount in PKR (minimum Rs. 1).",
  "donate.invalidName": "Please enter your name or choose Anonymous.",

  // Track
  "track.title": "Track Your Donation",
  "track.subtitle":
    "Enter your tracking code (e.g. MM-4829) to check your donation status. Your saved codes load automatically.",
  "track.searchPh": "MM-4829",
  "track.searchBtn": "Search",
  "track.saved": "Saved on this device",
  "track.noSaved": "No saved tracking codes on this device yet.",
  "track.clear": "Clear saved",
  "track.pendingTitle": "Verification in Progress",
  "track.pendingBody":
    "Thank you! An admin is currently verifying your payment screenshot and transaction details. This usually takes a few hours. Please check back soon.",
  "track.approvedTitle": "Donation Verified — Thank You!",
  "track.approvedBody":
    "Dear {name}, your generous donation of {amount} PKR has been verified. You have just brought hope, medicine and care to a patient fighting a chronic or life-threatening illness. May your kindness return to you manifold.",
  "track.kindDonor": "Kind Donor",
  "track.rejectedTitle": "Donation Could Not Be Verified",
  "track.rejectedBody":
    "We're sorry, but your screenshot or transaction details could not be verified. Please double-check your Transaction ID and screenshot, then resubmit with accurate transaction details.",
  "track.ignoredTitle": "Submission Closed Without Penalty",
  "track.ignoredBody":
    "This submission was set aside by our admin team (for example, as an accidental duplicate or incomplete test) without affecting your account standing. If you made a real transfer, please submit it again with clear details.",
  "track.revisionTitle": "Correction Requested by Admin",
  "track.revisionBody":
    "Your donation was reviewed, and our admin team asked for a quick correction before approving it. Update your details below and resubmit — your tracking code stays the same.",
  "track.adminComment": "Admin note",
  "track.updateAmount": "Corrected Amount (PKR)",
  "track.updateTid": "Transaction ID (TID)",
  "track.updateReceiptOptional": "Replace screenshot (optional — leave blank to keep existing)",
  "track.submitRevision": "Update & Resubmit for Verification",
  "track.revisionSuccess": "Updated! Your donation is back in the verification queue under the same tracking code.",
  "track.resubmit": "Resubmit donation",
  "track.notFound": "No donation found for this tracking code. Please check the code and try again.",
  "track.codeLabel": "Tracking code",
  "track.amountLabel": "Amount",
  "track.methodLabel": "Payment method",
  "track.dateLabel": "Submitted on",
  "track.statusLabel": "Status",

  // Transparency
  "transparency.title": "Donations Today",
  "transparency.subtitle":
    "A public, auditable ledger of every verified donation. Pick any date to prevent corruption and see exactly where every rupee came from.",
  "transparency.date": "Select date (Pakistan Time)",
  "transparency.totalBtn": "Calculate Today's Total Sum",
  "transparency.totalLabel": "Verified total for selected date",
  "transparency.donor": "Donor Name",
  "transparency.amount": "Amount (PKR)",
  "transparency.method": "Payment Method",
  "transparency.time": "Timestamp",
  "transparency.anonymous": "Anonymous",
  "transparency.empty": "No verified donations recorded for this date yet.",
  "transparency.loading": "Loading ledger…",
  "transparency.error": "Could not load the ledger. Please try again.",
  "transparency.count": "{count} verified donation(s)",

  // Complaints
  "complaints.title": "Complaints & Disputes",
  "complaints.subtitle":
    "If something went wrong with your donation or verification, tell us. Our admin team reads every complaint and posts an official reply here.",
  "complaints.messageLabel": "Your complaint",
  "complaints.messagePh": "Describe your issue clearly…",
  "complaints.trackingOptional": "Tracking code (optional)",
  "complaints.screenshotOptional": "Attach screenshot (optional)",
  "complaints.explain":
    "Screenshots are compressed in your browser before upload. Resolved complaints are deleted immediately; unresolved complaints are auto-deleted after 48 hours.",
  "complaints.submit": "Submit Complaint",
  "complaints.submitting": "Submitting…",
  "complaints.success": "Complaint submitted. An admin will reply here soon.",
  "complaints.error": "Could not submit your complaint. Please try again.",
  "complaints.myTitle": "My Complaints",
  "complaints.open": "Open",
  "complaints.resolved": "Resolved",
  "complaints.reply": "Official reply",
  "complaints.noReply": "Awaiting admin reply…",
  "complaints.markResolved": "Mark as Resolved",
  "complaints.empty": "You have not submitted any complaints on this device.",
  "complaints.confirmResolve": "Thanks for confirming! This complaint will now be purged.",

  // Admin
  "admin.loginTitle": "Admin Login",
  "admin.loginSubtitle": "Volunteer dashboard — password required",
  "admin.password": "Password",
  "admin.passwordPh": "Enter admin password",
  "admin.loginBtn": "Sign in",
  "admin.loginError": "Incorrect password. Please try again.",
  "admin.logout": "Sign out",
  "admin.tabVerify": "Donations Verification",
  "admin.tabAccounts": "Payment Accounts",
  "admin.tabComplaints": "Complaints Center",
  "admin.tabSettings": "Site Settings",
  "admin.all": "All",
  "admin.pending": "Pending",
  "admin.approved": "Approved",
  "admin.rejected": "Rejected",
  "admin.ignored": "Ignored",
  "admin.needsRevision": "Needs Revision",
  "admin.sortDateNew": "Newest first",
  "admin.sortDateOld": "Oldest first",
  "admin.sortAmountHigh": "Amount: high to low",
  "admin.sortAmountLow": "Amount: low to high",
  "admin.approve": "Verify & Approve",
  "admin.reject": "Reject",
  "admin.ignore": "Ignore",
  "admin.returnRevision": "Return with Note",
  "admin.returnTitle": "Return Submission to Donor for Correction",
  "admin.returnDesc":
    "Admins cannot edit donor amounts directly. Write a clear note explaining what the donor needs to fix (for example, matching the entered PKR amount to their receipt screenshot).",
  "admin.returnNoteLabel": "Comment for donor",
  "admin.returnNotePh": "e.g. Your receipt shows Rs. 500, but Rs. 5,000 was entered. Please update the amount and resubmit.",
  "admin.returnSend": "Send Back to Donor",
  "admin.purgeReceipt": "Purge Screenshot (3d+)",
  "admin.receiptPurgedBadge": "Screenshot purged",
  "admin.confirmPurgeReceipt":
    "Permanently delete this receipt screenshot while keeping the verified text & TID record in the public ledger?",
  "admin.delete": "Delete",
  "admin.deleted": "Record deleted.",
  "admin.viewReceipt": "View receipt",
  "admin.noReceipt": "No receipt",
  "admin.noDonations": "No donations match this filter.",
  "admin.receiptAlt": "Donation receipt screenshot",
  "admin.zoomHint": "Scroll or pinch to zoom · click outside to close",
  "admin.approvedProtected":
    "Approved text records are protected and remain in the permanent public ledger. Their receipt screenshots can be purged manually after 3 days (or auto-purged after 45 days).",
  "admin.addAccount": "Add payment account",
  "admin.editAccount": "Edit payment account",
  "admin.method": "Payment method",
  "admin.methodPh": "e.g. Easypaisa",
  "admin.accountTitleLabel": "Account title",
  "admin.accountNumberLabel": "Account / mobile number",
  "admin.instructionsLabel": "Custom instructions",
  "admin.qrLabel": "QR code image",
  "admin.active": "Active",
  "admin.inactive": "Inactive",
  "admin.save": "Save",
  "admin.cancel": "Cancel",
  "admin.deleteAccount": "Delete account",
  "admin.accountsSaved": "Payment account saved.",
  "admin.accountsDeleted": "Payment account deleted.",
  "admin.complaintsPurge": "Purge resolved / expired",
  "admin.purged": "Purge complete.",
  "admin.replyPh": "Type an official reply…",
  "admin.postReply": "Post reply",
  "admin.noComplaints": "No complaints right now.",
  "admin.settingsTitle": "Support Contacts, Donations Gate & Chatbot",
  "admin.whatsapp": "WhatsApp number",
  "admin.phone": "Phone number",
  "admin.email": "Support email",
  "admin.donationsToggle": "Accepting Donations",
  "admin.donationsDesc":
    "Turn OFF to temporarily pause new donation submissions (protects against spam floods or during maintenance).",
  "admin.chatbotToggle": "AI Chatbot",
  "admin.chatbotDesc": "Show or hide the floating AI assistant for visitors.",
  "admin.settingsSaved": "Settings saved.",
  "admin.confirmReject": "Reject this submission as fake/invalid? (This adds a strike to the sender's device.)",
  "admin.confirmIgnore": "Ignore this submission without penalizing the sender's device?",
  "admin.confirmDelete": "Delete this record and its screenshot?",

  // Chatbot
  "chat.open": "Open AI assistant",
  "chat.close": "Close AI assistant",
  "chat.title": "MicroMercy Assistant",
  "chat.subtitle": "Ask me anything about donating",
  "chat.ph": "Type your question…",
  "chat.send": "Send",
  "chat.thinking": "Thinking…",
  "chat.error": "Sorry, I could not answer right now. Please try again.",
  "chat.hello":
    "Assalam-o-Alaikum! I am the MicroMercy assistant. Ask me how to donate, how verification works, or how to track your donation — in English or Urdu.",
  "chat.s1": "How do I donate?",
  "chat.s2": "How is my donation verified?",
  "chat.s3": "How do I track my donation?",

  // Footer
  "footer.mission":
    "MicroMercy is a volunteer-run initiative bringing transparent micro-donations to underprivileged chronic-care and cancer patients across Pakistan. Every verified rupee is published in our public daily ledger.",
  "footer.quickLinks": "Quick links",
  "footer.contact": "Contact & support",
  "footer.whatsapp": "WhatsApp",
  "footer.phone": "Phone",
  "footer.email": "Email",
  "footer.rights": "All rights reserved.",
  "footer.transparencyNote": "Every donation is verified and publicly auditable.",

  // Common
  "common.loading": "Loading…",
  "common.error": "Something went wrong.",
  "common.retry": "Retry",
  "common.pkr": "PKR",
  "common.rs": "Rs.",
  "common.language": "Language",
  "common.englishShort": "EN",
  "common.urduShort": "اردو",
};

const ur: Dict = {
  // Navigation
  "nav.home": "ہوم",
  "nav.track": "عطیہ ٹریک کریں",
  "nav.transparency": "آج کے عطیات",
  "nav.complaints": "شکایات",
  "nav.admin": "ایڈمن",
  "nav.menu": "مینیو",
  "nav.close": "مینیو بند کریں",

  // Brand
  "brand.name": "مائیکرو مرسی",
  "brand.tagline": "پاکستان میں دائمی علاج اور کینسر کے مریضوں کے لیے شفاف مائیکرو عطیات",

  // Hero
  "hero.phrase1": "آپ کا ایک چھوٹا سا عطیہ کسی معصوم کی زندگی بچا سکتا ہے",
  "hero.phrase2": "آپ کا ایک روپیہ کسی کی دوائی بن سکتا ہے",
  "hero.phrase3": "تھوڑا دیں، زندگی بچائیں — ہر روپیہ حساب میں ہے",
  "hero.phrase4": "صد فیصد شفافیت۔ ہر عطیہ کی تصدیق، ہر روپے کا حساب۔",
  "hero.cta": "ابھی عطیہ دیں",
  "hero.secondary": "آج کا میزان دیکھیں",
  "hero.slideAlt": "مائیکرو مرسی مہم کی تصویر",

  // Donate flow
  "donate.title": "تھوڑی سی رقم دیں، ایک زندگی بچائیں",
  "donate.subtitle":
    "ادائیگی کا طریقہ منتخب کریں، کوئی بھی رقم منتقل کریں، اور اپنی ادائیگی کا اسکرین شاٹ اپ لوڈ کریں۔ ہماری ٹیم ہر عطیے کی تصدیق کرتی ہے۔",
  "donate.step1": "مرحلہ 1 — ادائیگی کا طریقہ منتخب کریں",
  "donate.step2": "مرحلہ 2 — رقم بھیجیں اور رسید اپ لوڈ کریں",
  "donate.accountTitle": "اکاؤنٹ کا عنوان",
  "donate.accountNumber": "اکاؤنٹ / موبائل نمبر",
  "donate.iban": "آئی بی اے این",
  "donate.instructions": "ہدایات",
  "donate.copy": "نقل کریں",
  "donate.copied": "نقل ہو گیا!",
  "donate.back": "طریقہ بدلیں",
  "donate.receiptTitle": "ادائیگی کا اسکرین شاٹ اپ لوڈ کریں",
  "donate.receiptExplain":
    "آپ کا اسکرین شاٹ عوامی شفافیت اور آڈٹ کی تصدیق کے لیے عارضی طور پر محفوظ کیا جاتا ہے۔ یہ اپ لوڈ سے پہلے آپ کے براؤزر میں کمپریس کیا جاتا ہے اور تصدیق کے 45 دن بعد خود بخود حذف کر دیا جاتا ہے۔",
  "donate.chooseImage": "اسکرین شاٹ منتخب کریں",
  "donate.orDrop": "یا تصویر یہاں چھوڑیں",
  "donate.compressing": "کمپریس ہو رہا ہے…",
  "donate.compressed": "آپ کے براؤزر میں کمپریس ہو گیا",
  "donate.receiptRequired": "براہ کرم اپنی ادائیگی کا اسکرین شاٹ اپ لوڈ کریں۔",
  "donate.name": "آپ کا نام",
  "donate.namePh": "مثلاً احمد خان",
  "donate.anonymous": "نام ظاہر نہیں کیا گیا / گمنام",
  "donate.amount": "رقم (روپے)",
  "donate.amountPh": "مثلاً 500",
  "donate.tid": "ٹرانزیکشن آئی ڈی (TID)",
  "donate.tidPh": "مثلاً TXN-123456789",
  "donate.tidHelp": "اپنی ادائیگی کی ایپ یا بینک کی پرچی سے ٹرانزیکشن رفرنس درج کریں۔",
  "donate.submit": "تصدیق کے لیے عطیہ جمع کریں",
  "donate.submitting": "جمع ہو رہا ہے…",
  "donate.error": "کچھ غلط ہو گیا۔ براہ کرم دوبارہ کوشش کریں۔",
  "donate.dupTid":
    "یہ ٹرانزیکشن آئی ڈی پہلے ہی جمع کیا جا چکا ہے۔ براہ کرم اپنے ٹرانزیکشن کی تفصیلات چیک کریں اور درست TID درج کریں۔",
  "donate.blocked": "اس ڈیوائس سے بہت زیادہ غلط جمع کروائیں ہوئی ہیں۔ آپ دوبارہ جمع کرا سکتے ہیں بعد از",
  "donate.blockedPerm":
    "بار بار غلط جمع کروانے کی وجہ سے اس ڈیوائس سے عطیہ جمع کرنا مستقل طور پر بند کر دیا گیا ہے۔ اگر آپ کو لگتا ہے یہ غلطی ہے تو سپورٹ سے رابطہ کریں۔",
  "donate.pausedTitle": "ہم آپ کے جذبۂ خیر کو دل سے سلام پیش کرتے ہیں",
  "donate.pausedBody":
    "کسی مستحق مریض کی مدد کے لیے آگے آنے پر ہم تہہ دل سے آپ کے شکر گزار ہیں — آپ کی یہ ہمدردی ہمارے لیے بہت قیمتی ہے۔ انتظامی تصدیق اور دیکھ بھال کے باعث نئے عطیات جمع کروانے کا عمل عارضی طور پر روکا گیا ہے۔ براہ کرم دل برداشتہ نہ ہوں اور ایڈمن کی جانب سے نظام دوبارہ کھلنے پر تشریف لائیں۔",
  "donate.pausedBack": "ادائیگی کے طریقوں پر واپس جائیں",
  "donate.successTitle": "آپ کی سخاوت کا شکریہ!",
  "donate.successBody":
    "آپ کا عطیہ موصول ہو گیا ہے اور اب ہماری ایڈمن ٹیم اس کی تصدیق کر رہی ہے۔ اپنا ٹریکنگ کوڈ محفوظ رکھیں — آپ اس سے کسی بھی وقت اپنے عطیے کی حالت چیک کر سکتے ہیں۔",
  "donate.yourCode": "آپ کا ٹریکنگ کوڈ",
  "donate.successNote":
    "ایک ایڈمن آپ کے عطیے کی تصدیق کر رہا ہے۔ تصدیق شدہ عطیات عوامی شفافیت کی رپورٹ میں شائع ہوتے ہیں۔",
  "donate.trackIt": "اس عطیے کو ٹریک کریں",
  "donate.donateAgain": "دوبارہ عطیہ دیں",
  "donate.loadingMethods": "ادائیگی کے طریقے لوڈ ہو رہے ہیں…",
  "donate.noMethods": "اس وقت کوئی ادائیگی کا طریقہ دستیاب نہیں ہے۔ براہ کرم بعد میں کوشش کریں۔",
  "donate.invalidAmount": "براہ کرم روپے میں درست رقم درج کریں (کم از کم 1 روپیہ)۔",
  "donate.invalidName": "براہ کرم اپنا نام درج کریں یا گمنام منتخب کریں۔",

  // Track
  "track.title": "اپنے عطیے کو ٹریک کریں",
  "track.subtitle":
    "اپنا ٹریکنگ کوڈ درج کریں (مثلاً MM-4829) تاکہ اپنے عطیے کی حالت جانچ سکیں۔ آپ کے محفوظ کوڈ خود بخود لوڈ ہوتے ہیں۔",
  "track.searchPh": "MM-4829",
  "track.searchBtn": "تلاش کریں",
  "track.saved": "اس ڈیوائس پر محفوظ",
  "track.noSaved": "اس ڈیوائس پر ابھی کوئی محفوظ ٹریکنگ کوڈ نہیں ہے۔",
  "track.clear": "محفوظ کوڈز صاف کریں",
  "track.pendingTitle": "تصدیق جاری ہے",
  "track.pendingBody":
    "شکریہ! ایک ایڈمن آپ کے اسکرین شاٹ اور ٹرانزیکشن کی تفصیلات کی تصدیق کر رہا ہے۔ عام طور پر یہ چند گھنٹوں میں مکمل ہو جاتا ہے۔ براہ کرم جلد دوبارہ چیک کریں۔",
  "track.approvedTitle": "عطیہ تصدیق شدہ — شکریہ!",
  "track.approvedBody":
    "پیارے {name}، آپ کے {amount} روپے کے سخاوتی عطیے کی تصدیق ہو گئی ہے۔ آپ نے ایک دائمی یا جان لیوا بیماری سے لڑتے مریض کے لیے امید، دوائی اور دیکھ بھال پہنچائی ہے۔ آپ کا احسان آپ کو کئی گنا لوٹے۔",
  "track.kindDonor": "سخاوتی ہمدرد",
  "track.rejectedTitle": "عطیے کی تصدیق نہیں ہو سکی",
  "track.rejectedBody":
    "ہمیں افسوس ہے، آپ کا اسکرین شاٹ یا ٹرانزیکشن کی تفصیلات تصدیق نہیں ہو سکیں۔ براہ کرم اپنا ٹرانزیکشن آئی ڈی اور اسکرین شاٹ دوبارہ چیک کریں اور درست تفصیلات کے ساتھ دوبارہ جمع کریں۔",
  "track.ignoredTitle": "درخواست بغیر کسی پابندی کے بند کر دی گئی",
  "track.ignoredBody":
    "ہماری ایڈمن ٹیم نے اس اندراج کو (مثلاً غلطی سے دو بار جمع ہونے یا نامکمل ٹیسٹ کی وجہ سے) آپ کی ڈیوائس پر کوئی پابندی لگائے بغیر الگ کر دیا ہے۔ اگر آپ نے واقعی رقم بھیجی ہے تو براہ کرم واضح تفصیلات کے ساتھ دوبارہ جمع کروائیں۔",
  "track.revisionTitle": "ایڈمن کی جانب سے تصحیح درکار ہے",
  "track.revisionBody":
    "آپ کے عطیے کا جائزہ لیا گیا ہے اور منظوری سے قبل ایڈمن ٹیم نے معمولی تصحیح کی درخواست کی ہے۔ نیچے اپنی تفصیلات درست کر کے دوبارہ جمع کروائیں — آپ کا ٹریکنگ کوڈ وہی رہے گا۔",
  "track.adminComment": "ایڈمن کا پیغام",
  "track.updateAmount": "درست رقم (روپے)",
  "track.updateTid": "ٹرانزیکشن آئی ڈی (TID)",
  "track.updateReceiptOptional": "اسکرین شاٹ تبدیل کریں (اختیاری — پرانا برقرار رکھنے کے لیے خالی چھوڑیں)",
  "track.submitRevision": "تصحیح کے بعد دوبارہ جمع کریں",
  "track.revisionSuccess": "اپ ڈیٹ ہو گیا! آپ کا عطیہ اسی ٹریکنگ کوڈ کے ساتھ دوبارہ تصدیق کے لیے بھیج دیا گیا ہے۔",
  "track.resubmit": "دوبارہ عطیہ جمع کریں",
  "track.notFound": "اس ٹریکنگ کوڈ سے کوئی عطیہ نہیں ملا۔ براہ کرم کوڈ چیک کر کے دوبارہ کوشش کریں۔",
  "track.codeLabel": "ٹریکنگ کوڈ",
  "track.amountLabel": "رقم",
  "track.methodLabel": "ادائیگی کا طریقہ",
  "track.dateLabel": "جمع کرنے کی تاریخ",
  "track.statusLabel": "حالت",

  // Transparency
  "transparency.title": "آج کے عطیات",
  "transparency.subtitle":
    "ہر تصدیق شدہ عطیے کی عوامی اور قابلِ آڈٹ رپورٹ۔ بدعنوانی روکنے کے لیے کوئی بھی تاریخ منتخب کریں اور دیکھیں کہ ہر روپیہ کہاں سے آیا۔",
  "transparency.date": "تاریخ منتخب کریں (پاکستان کا وقت)",
  "transparency.totalBtn": "آج کا کل میزان معلوم کریں",
  "transparency.totalLabel": "منتخب تاریخ کی تصدیق شدہ کل رقم",
  "transparency.donor": "عطیہ دینے والے کا نام",
  "transparency.amount": "رقم (روپے)",
  "transparency.method": "ادائیگی کا طریقہ",
  "transparency.time": "وقت",
  "transparency.anonymous": "نام ظاہر نہیں کیا گیا",
  "transparency.empty": "اس تاریخ کے لیے ابھی کوئی تصدیق شدہ عطیہ درج نہیں ہے۔",
  "transparency.loading": "رپورٹ لوڈ ہو رہی ہے…",
  "transparency.error": "رپورٹ لوڈ نہیں ہو سکی۔ براہ کرم دوبارہ کوشش کریں۔",
  "transparency.count": "{count} تصدیق شدہ عطیے",

  // Complaints
  "complaints.title": "شکایات و اعتراضات",
  "complaints.subtitle":
    "اگر آپ کے عطیے یا تصدیق میں کچھ غلط ہوا ہو تو ہمیں بتائیں۔ ہماری ایڈمن ٹیم ہر شکایت پڑھتی ہے اور یہاں سرکاری جواب دیتی ہے۔",
  "complaints.messageLabel": "آپ کی شکایت",
  "complaints.messagePh": "اپنا مسئلہ واضح لکھیں…",
  "complaints.trackingOptional": "ٹریکنگ کوڈ (اختیاری)",
  "complaints.screenshotOptional": "اسکرین شاٹ منسلک کریں (اختیاری)",
  "complaints.explain":
    "اسکرین شاٹس اپ لوڈ سے پہلے آپ کے براؤزر میں کمپریس ہوتے ہیں۔ حل شدہ شکایات فوراً حذف کر دی جاتی ہیں؛ غیر حل شدہ شکایات 48 گھنٹے بعد خود بخود حذف ہو جاتی ہیں۔",
  "complaints.submit": "شکایت جمع کریں",
  "complaints.submitting": "جمع ہو رہی ہے…",
  "complaints.success": "شکایت جمع ہو گئی۔ ایک ایڈمن جلد یہاں جواب دے گا۔",
  "complaints.error": "آپ کی شکایت جمع نہیں ہو سکی۔ براہ کرم دوبارہ کوشش کریں۔",
  "complaints.myTitle": "میری شکایات",
  "complaints.open": "کھلی ہوئی",
  "complaints.resolved": "حل شدہ",
  "complaints.reply": "سرکاری جواب",
  "complaints.noReply": "ایڈمن کے جواب کا انتظار ہے…",
  "complaints.markResolved": "حل شدہ / مطمئن",
  "complaints.empty": "آپ نے اس ڈیوائس سے ابھی کوئی شکایت جمع نہیں کروائی۔",
  "complaints.confirmResolve": "تصدیق کا شکریہ! یہ شکایت اب حذف کر دی جائے گی۔",

  // Admin
  "admin.loginTitle": "ایڈمن لاگ ان",
  "admin.loginSubtitle": "رضاکار ڈیش بورڈ — پاس ورڈ درکار ہے",
  "admin.password": "پاس ورڈ",
  "admin.passwordPh": "ایڈمن پاس ورڈ درج کریں",
  "admin.loginBtn": "سائن ان کریں",
  "admin.loginError": "پاس ورڈ غلط ہے۔ براہ کرم دوبارہ کوشش کریں۔",
  "admin.logout": "سائن آؤٹ",
  "admin.tabVerify": "عطیات کی تصدیق",
  "admin.tabAccounts": "ادائیگی کے اکاؤنٹس",
  "admin.tabComplaints": "شکایات سنٹر",
  "admin.tabSettings": "سائٹ کی ترتیبات",
  "admin.all": "سب",
  "admin.pending": "زیرِ التواء",
  "admin.approved": "تصدیق شدہ",
  "admin.rejected": "مسترد",
  "admin.ignored": "نظر انداز",
  "admin.needsRevision": "تصحیح درکار",
  "admin.sortDateNew": "پہلے نیا",
  "admin.sortDateOld": "پہلے پرانا",
  "admin.sortAmountHigh": "رقم: زیادہ سے کم",
  "admin.sortAmountLow": "رقم: کم سے زیادہ",
  "admin.approve": "تصدیق کریں اور منظور کریں",
  "admin.reject": "مسترد کریں",
  "admin.ignore": "نظر انداز کریں",
  "admin.returnRevision": "تبصرہ کے ساتھ واپس کریں",
  "admin.returnTitle": "تصحیح کے لیے عطیہ دہندہ کو واپس بھیجیں",
  "admin.returnDesc":
    "ایڈمن براہِ راست عطیے کی رقم تبدیل نہیں کر سکتا۔ واضح پیغام لکھیں کہ عطیہ دہندہ کو کیا درست کرنا ہے (مثلاً رسید کے مطابق رقم درست کریں)۔",
  "admin.returnNoteLabel": "عطیہ دہندہ کے لیے پیغام",
  "admin.returnNotePh": "مثلاً آپ کی رسید میں 500 روپے ہیں لیکن 5000 درج کیے گئے ہیں۔ براہ کرم رقم درست کر کے دوبارہ جمع کروائیں۔",
  "admin.returnSend": "عطیہ دہندہ کو واپس بھیجیں",
  "admin.purgeReceipt": "اسکرین شاٹ حذف کریں (3 دن+)",
  "admin.receiptPurgedBadge": "اسکرین شاٹ حذف شدہ",
  "admin.confirmPurgeReceipt":
    "کیا آپ واقعی اس رسید کا اسکرین شاٹ مستقل طور پر حذف کرنا چاہتے ہیں؟ تصدیق شدہ متن اور ٹرانزیکشن آئی ڈی عوامی رپورٹ میں برقرار رہیں گے۔",
  "admin.delete": "حذف کریں",
  "admin.deleted": "ریکارڈ حذف ہو گیا۔",
  "admin.viewReceipt": "رسید دیکھیں",
  "admin.noReceipt": "کوئی رسید نہیں",
  "admin.noDonations": "اس فلٹر سے کوئی عطیہ نہیں ملتا۔",
  "admin.receiptAlt": "عطیے کے اسکرین شاٹ کی رسید",
  "admin.zoomHint": "زوم کرنے کے لیے اسکرول یا پنچ کریں · بند کرنے کے لیے باہر کلک کریں",
  "admin.approvedProtected":
    "تصدیق شدہ تحریری ریکارڈ محفوظ ہیں اور عوامی رپورٹ میں مستقل رہتے ہیں۔ منظوری کے 3 دن بعد ان کے اسکرین شاٹس دستی طور پر حذف کیے جا سکتے ہیں (یا 45 دن بعد خودکار حذف ہو جاتے ہیں)۔",
  "admin.addAccount": "ادائیگی کا اکاؤنٹ شامل کریں",
  "admin.editAccount": "ادائیگی کا اکاؤنٹ تبدیل کریں",
  "admin.method": "ادائیگی کا طریقہ",
  "admin.methodPh": "مثلاً ایزی پیسہ",
  "admin.accountTitleLabel": "اکاؤنٹ کا عنوان",
  "admin.accountNumberLabel": "اکاؤنٹ / موبائل نمبر",
  "admin.instructionsLabel": "خصوصی ہدایات",
  "admin.qrLabel": "کیو آر کوڈ کی تصویر",
  "admin.active": "فعال",
  "admin.inactive": "غیر فعال",
  "admin.save": "محفوظ کریں",
  "admin.cancel": "منسوخ",
  "admin.deleteAccount": "اکاؤنٹ حذف کریں",
  "admin.accountsSaved": "ادائیگی کا اکاؤنٹ محفوظ ہو گیا۔",
  "admin.accountsDeleted": "ادائیگی کا اکاؤنٹ حذف ہو گیا۔",
  "admin.complaintsPurge": "حل شدہ / پرانی شکایات صاف کریں",
  "admin.purged": "صفائی مکمل ہو گئی۔",
  "admin.replyPh": "سرکاری جواب لکھیں…",
  "admin.postReply": "جواب شائع کریں",
  "admin.noComplaints": "اس وقت کوئی شکایت نہیں ہے۔",
  "admin.settingsTitle": "سپورٹ رابطے، عطیات کی بندش اور چیٹ بوٹ",
  "admin.whatsapp": "واٹس ایپ نمبر",
  "admin.phone": "فون نمبر",
  "admin.email": "سپورٹ ای میل",
  "admin.donationsToggle": "عطیات کی وصولی جاری رکھیں",
  "admin.donationsDesc":
    "نئے عطیات کی وصولی عارضی طور پر روکنے کے لیے اسے بند (OFF) کریں (حملوں یا دیکھ بھال کے دوران تحفظ کے لیے)۔",
  "admin.chatbotToggle": "اے آئی چیٹ بوٹ",
  "admin.chatbotDesc": "زائرین کے لیے تیرتا ہوا اے آئی اسسٹنٹ دکھائیں یا چھپائیں۔",
  "admin.settingsSaved": "ترتیبات محفوظ ہو گئیں۔",
  "admin.confirmReject": "اس اندراج کو جعلی/غلط قرار دے کر مسترد کریں؟ (اس سے بھیجنے والے کی ڈیوائس پر خلاف ورزی درج ہوگی۔)",
  "admin.confirmIgnore": "بھیجنے والے کی ڈیوائس پر کوئی پابندی لگائے بغیر اس اندراج کو نظر انداز کریں؟",
  "admin.confirmDelete": "یہ ریکارڈ اور اس کا اسکرین شاٹ حذف کریں؟",

  // Chatbot
  "chat.open": "اے آئی اسسٹنٹ کھولیں",
  "chat.close": "اے آئی اسسٹنٹ بند کریں",
  "chat.title": "مائیکرو مرسی اسسٹنٹ",
  "chat.subtitle": "عطیے کے بارے میں کچھ بھی پوچھیں",
  "chat.ph": "اپنا سوال لکھیں…",
  "chat.send": "بھیجیں",
  "chat.thinking": "سوچ رہا ہوں…",
  "chat.error": "معذرت، ابھی جواب نہیں دے سکا۔ براہ کرم دوبارہ کوشش کریں۔",
  "chat.hello":
    "السلام علیکم! میں مائیکرو مرسی کا اسسٹنٹ ہوں۔ مجھ سے پوچھیں کہ عطیہ کیسے دیں، تصدیق کیسے ہوتی ہے، یا اپنا عطیہ کیسے ٹریک کریں — انگریزی یا اردو میں۔",
  "chat.s1": "عطیہ کیسے دوں؟",
  "chat.s2": "میرے عطیے کی تصدیق کیسے ہوتی ہے؟",
  "chat.s3": "اپنا عطیہ کیسے ٹریک کروں؟",

  // Footer
  "footer.mission":
    "مائیکرو مرسی ایک رضاکارانہ اقدام ہے جو پاکستان بھر میں کم استطاعت والے دائمی علاج اور کینسر کے مریضوں تک شفاف مائیکرو عطیات پہنچاتا ہے۔ ہر تصدیق شدہ روپیہ ہماری عوامی روزانہ رپورٹ میں شائع ہوتا ہے۔",
  "footer.quickLinks": "فوری روابط",
  "footer.contact": "رابطہ و سپورٹ",
  "footer.whatsapp": "واٹس ایپ",
  "footer.phone": "فون",
  "footer.email": "ای میل",
  "footer.rights": "جملہ حقوق محفوظ ہیں۔",
  "footer.transparencyNote": "ہر عطیہ تصدیق شدہ اور عوامی طور پر قابلِ آڈٹ ہے۔",

  // Common
  "common.loading": "لوڈ ہو رہا ہے…",
  "common.error": "کچھ غلط ہو گیا۔",
  "common.retry": "دوبارہ کوشش کریں",
  "common.pkr": "روپے",
  "common.rs": "روپیہ",
  "common.language": "زبان",
  "common.englishShort": "EN",
  "common.urduShort": "اردو",
};

const dictionaries: Record<Lang, Dict> = { en, ur };

interface LanguageContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
  isUrdu: boolean;
}

const LanguageContext = React.createContext<LanguageContextValue | null>(null);

const STORAGE_KEY = "mm_lang";

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = React.useState<Lang>("en");

  React.useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "ur" || saved === "en") setLangState(saved);
    } catch {
      /* ignore */
    }
  }, []);

  React.useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ur" ? "rtl" : "ltr";
  }, [lang]);

  const setLang = React.useCallback((next: Lang) => {
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* ignore */
    }
  }, []);

  const t = React.useCallback(
    (key: string, vars?: Record<string, string | number>) => {
      let text = dictionaries[lang][key] ?? dictionaries.en[key] ?? key;
      if (vars) {
        for (const [name, value] of Object.entries(vars)) {
          text = text.replaceAll(`{${name}}`, String(value));
        }
      }
      return text;
    },
    [lang]
  );

  const value = React.useMemo(
    () => ({ lang, setLang, t, isUrdu: lang === "ur" }),
    [lang, setLang, t]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLang(): LanguageContextValue {
  const ctx = React.useContext(LanguageContext);
  if (!ctx) throw new Error("useLang must be used within LanguageProvider");
  return ctx;
}