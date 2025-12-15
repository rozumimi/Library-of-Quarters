const prisma = require('./prismaClient');

module.exports.getAllRoom = async function getAllRoom() {
 return prisma.room.findMany();
};
