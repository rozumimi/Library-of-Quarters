const prisma = require('./prismaClient');

module.exports.getReservationsByRoom = async function getReservationsByRoom(roomId) {
  const reservations = await prisma.reservation.findMany({
    where: { room_id: Number(roomId) },
    select: { date: true } 
  });

  return reservations.map(r => r.date.toISOString().split('T')[0]);
  
};



module.exports.getAllReservation = async function getAllReservation() {
  return prisma.reservation.findMany();
};


