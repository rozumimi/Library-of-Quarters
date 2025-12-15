const prisma = require('../src/models/prismaClient');

// Seed Cart Categories
const cartCategories = [
  { name: 'book' },
  { name: 'event' },
  { name: 'room' },
];

// Seed Persons
const persons = [
  { email: 'alice@example.com', name: 'Alice' },
  { email: 'bob@example.com', name: 'Bob' },
  { email: 'carol@example.com', name: 'Carol' },
  { email: 'dave@example.com', name: 'Dave' },
  { email: 'eve@example.com', name: 'Eve' },
];

// Seed Rooms
const rooms = [
  { name: "Study Room 1", capacity: 4, location: "Level 2", description: "Small study room with whiteboard" },
  { name: "Study Room 2", capacity: 6, location: "Level 3", description: "Medium room with TV display" },
  { name: "Conference Room A", capacity: 12, location: "Level 1", description: "Large meeting room with projector" },
  { name: "Meeting Room B", capacity: 8, location: "Level 4", description: "Spacious room for team meetings" }
];

// Seed Tags
const tags = [
  { name: "Wellness" },
  { name: "Cooking" },
  { name: "Science" },
  { name: "Music" },
];

// Seed Events
const events = [
  {
    name: "Yoga Class",
    description: "A relaxing morning yoga session",
    date: new Date("2025-12-10T08:00:00"),
    location: "Community Hall",
    tagId: 1, // Wellness
  },
  {
    name: "Cooking Workshop",
    description: "Learn to cook healthy meals",
    date: new Date("2025-12-12T14:00:00"),
    location: "Kitchen Studio",
    tagId: 2, // Cooking
  },
  {
    name: "Science Talk",
    description: "Educational lecture on space exploration",
    date: new Date("2025-12-15T16:00:00"),
    location: "Auditorium",
    tagId: 3, // Science
  },
  {
    name: "Live Concert",
    description: "Enjoy live music performances",
    date: new Date("2025-12-20T19:00:00"),
    location: "City Park",
    tagId: 4, // Music
  },
];

async function main() {
  const insertedCategories = await prisma.cartCategory.createMany({
    data: cartCategories,
  });

  const insertedPersons = await prisma.person.createMany({
    data: persons,
  });

  const insertedRooms = await prisma.room.createMany({
    data: rooms,
  });

  const insertedTags = await prisma.tag.createMany({
    data: tags,
  });

  const insertedEvents = await prisma.event.createMany({
    data: events,
  });

  console.log('Inserted Cart Categories:', insertedCategories);
  console.log('Inserted Persons:', insertedPersons);
  console.log('Inserted Rooms:', insertedRooms);
  console.log('Inserted Tags:', insertedTags);
  console.log('Inserted Events:', insertedEvents);

  console.log('Seed data inserted successfully');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
