import { db } from "../src/lib/db";

async function main() {
  const settings = await db.siteSetting.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      whatsappNumber: "+92 300 1234567",
      phoneNumber: "+92 21 111 234 567",
      supportEmail: "support@micromercy.pk",
      chatbotEnabled: true,
    },
  });

  const defaults = [
    {
      method: "Easypaisa",
      accountTitle: "MicroMercy Foundation",
      accountNumber: "0345 1234567",
      iban: null,
      instructions:
        "Open the Easypaisa app, choose 'Send Money', enter the number above, and use your tracking code in the reference note.",
      sortOrder: 1,
    },
    {
      method: "JazzCash",
      accountTitle: "MicroMercy Foundation",
      accountNumber: "0300 7654321",
      iban: null,
      instructions:
        "Open the JazzCash app, choose 'Send Money', enter the number above, then upload your payment screenshot below.",
      sortOrder: 2,
    },
    {
      method: "HBL",
      accountTitle: "MicroMercy Foundation Trust",
      accountNumber: "0012 3456 7890",
      iban: "PK36HABB0012345678901234",
      instructions: "Use IBAN for transfers. Add your tracking code in the transfer description.",
      sortOrder: 3,
    },
    {
      method: "Bank of Khyber",
      accountTitle: "MicroMercy Foundation Trust",
      accountNumber: "9876 5432 1098",
      iban: "PK58BOKP9876543210987654",
      instructions: "Use IBAN for transfers. Keep the bank slip and upload it below.",
      sortOrder: 4,
    },
    {
      method: "Meezan Bank",
      accountTitle: "MicroMercy Foundation Trust",
      accountNumber: "5544 3322 1100",
      iban: "PK74MEZN5544332211003456",
      instructions: "Use IBAN for transfers. Meezan M2A transfers are also accepted.",
      sortOrder: 5,
    },
  ];

  for (const account of defaults) {
    const existing = await db.paymentAccount.findFirst({
      where: { method: account.method },
    });
    if (!existing) {
      await db.paymentAccount.create({ data: account });
    }
  }

  console.log("Seed complete:", settings.id);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
