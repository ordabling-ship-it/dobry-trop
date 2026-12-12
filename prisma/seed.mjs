import { PrismaClient } from '@prisma/client';
import { hash } from 'bcryptjs';
import { writeFileSync } from 'node:fs';

// Seed wyłącznie w trybie demo. Bez DEMO_MODE=true skrypt odmawia działania,
// więc przypadkowe uruchomienie na bazie z realnymi użytkownikami niczego nie zmieni.
if (process.env.DEMO_MODE !== 'true') {
  console.error('Dane przykładowe wolno dodać tylko przy DEMO_MODE=true.');
  process.exit(1);
}
// Jawne, publikowane hasło kont demonstracyjnych — ułatwia testowanie wdrożenia.
// Dane są fikcyjne i nie mają wartości realnych.
const DEMO_PASSWORD = process.env.DEMO_PASSWORD || 'DobryTropDemo2026';
const db = new PrismaClient();
const areas = [
  ['Śródmieście', 53.429, 14.552], ['Pogodno', 53.435, 14.505], ['Niebuszewo', 53.455, 14.551],
  ['Warszewo', 53.478, 14.54], ['Dąbie', 53.392, 14.647], ['Gumieńce', 53.399, 14.499],
  ['Pomorzany', 53.4, 14.538], ['Zdroje', 53.378, 14.609], ['Krzekowo', 53.445, 14.475], ['Żelechowa', 53.462, 14.568],
];
const credentials = [];
async function makeUser(role, index) {
  const email = `${role.toLowerCase()}${index}@demo.invalid`;
  const password = DEMO_PASSWORD;
  credentials.push(`${role} ${index}: ${email} | ${password}`);
  return db.user.create({ data: {
    name: `${role === 'SENIOR' ? 'Senior' : role === 'CAREGIVER' ? 'Opiekun' : role === 'ADMIN' ? 'Administrator' : 'Właściciel'} demo ${String(index).padStart(2,'0')}`,
    email, passwordHash: await hash(password, 12), role, area: `Szczecin, ${areas[index % areas.length][0]}`,
    // Synthetic demo mailbox: this records fixture access, NOT actual identity verification.
    emailVerifiedAt: new Date(),
    ...(role === 'SENIOR' || role === 'CAREGIVER' ? { caregiver: { create: {
      description: 'Przykładowy profil demonstracyjny. Lubię spokojne spacery i poznawanie psów.',
      services: ['SPACER','GODZINOWA','CALODNIOWA'], sizes: ['SMALL','MEDIUM','LARGE'],
      pricePerHour: 2900 + (index % 8) * 400,
      latitude: areas[index % areas.length][1], longitude: areas[index % areas.length][2],
      housing: 'Mieszkanie / dom — dane przykładowe', available: true,
    } } } : {}),
  }, include: { caregiver: true } });
}
try {
  const any = await db.user.findFirst({ where: { email: { endsWith: '@demo.invalid' } } });
  if (any) { console.error('Dane demo już istnieją; nie nadpisuję kont ani haseł.'); process.exitCode = 1; }
  else {
    await db.setting.createMany({ data: [
      ['commission_percent','15'], ['premium_pln','29.99'], ['promoted_pln','19.99'], ['points_per_hour','1'], ['regular_care_pln','0'],
    ].map(([key,value]) => ({key,value})), skipDuplicates: true });
    const owners = [], seniors = [], carers = [];
    for (let i=0;i<30;i++) owners.push(await makeUser('OWNER',i+1));
    for (let i=0;i<20;i++) seniors.push(await makeUser('SENIOR',i+1));
    for (let i=0;i<15;i++) carers.push(await makeUser('CAREGIVER',i+1));
    const admin = await makeUser('ADMIN',1);
    const dogs = [];
    for (let i=0;i<50;i++) dogs.push(await db.dog.create({ data: { ownerId: owners[i % owners.length].id, name: `Pies demo ${i+1}`, breed: ['mieszaniec','labrador','beagle','kundelek'][i%4], age: 1+i%12, weight: 5+i%30, size: ['SMALL','MEDIUM','LARGE'][i%3], temperament: ['spokojny','towarzyski','aktywny'][i%3] } }));
    for (let i=0;i<8;i++) {
      const startAt = new Date(Date.now()+(i+2)*86400_000);
      const booking = await db.booking.create({ data: { ownerId: dogs[i].ownerId, dogId: dogs[i].id, caregiverId: (i%2 ? carers[i].caregiver : seniors[i].caregiver).id, service: 'SPACER', startAt, endAt: new Date(startAt.getTime()+3600_000), totalGrosze: 3500, platformGrosze: 525, status: i%2 ? 'REQUESTED' : 'CONFIRMED' } });
      await db.message.create({ data: { bookingId: booking.id, authorId: booking.ownerId, body: 'Wiadomość demonstracyjna: czy możemy się wcześniej zapoznać z psem?' } });
    }
    for (let i=0;i<5;i++) await db.walk.create({ data: { organizerId: owners[i].id, title: `Spacer demo: ${areas[i][0]}`, area: `Szczecin, ${areas[i][0]}`, startAt: new Date(Date.now()+(i+2)*86400_000), description: 'Fikcyjne wydarzenie demonstracyjne.', latitude: areas[i][1], longitude: areas[i][2], members: { create: { userId: owners[i].id } } } });
    for (let i=0;i<3;i++) await db.post.create({ data: { authorId: owners[i].id, body: `Post demonstracyjny ${i+1}: Szukam towarzystwa na spacer po Szczecinie. To dane fikcyjne.` } });
    for (let i=0;i<5;i++) await db.pointTransaction.create({ data: { userId: owners[i].id, amount: 20, reason: 'Przykładowe punkty testowe — bez wartości pieniężnej' } });
    credentials.push(`ADMIN panel: ${admin.email}`);
    const path = '.demo-credentials';
    writeFileSync(path, `WYŁĄCZNIE DEMO — dane fikcyjne, nie używać poza lokalnym środowiskiem.\n${credentials.join('\n')}\n`, { mode: 0o600 });
    console.log('Utworzono: 30 właścicieli, 20 seniorów, 15 opiekunów, 50 psów, admin, rezerwacje i spacery. Hasła w pliku .demo-credentials (ignorowanym przez git).');
  }
} finally { await db.$disconnect(); }
