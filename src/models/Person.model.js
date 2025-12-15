const prisma = require('./prismaClient');
const bcrypt = require('bcryptjs');

module.exports.getAllPersons = async function getAllPersons() {
  return prisma.person.findMany();
};

module.exports.findPersonByEmail = async function findPersonByEmail(email) {
  return prisma.person.findUnique({ where: { email } });
};

module.exports.registerPerson = async function registerPerson(name, email, password) {
  const hashed = await bcrypt.hash(password, 10);
  return prisma.person.create({
    data: { name, email, password: hashed },
  });
};

module.exports.updatePerson = async function updatePerson(id, name, email) {
  return prisma.person.update({
    where: { id },
    data: { name, email }
  });
};
