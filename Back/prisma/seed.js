require('dotenv').config();
const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  const email = process.env.ADMIN_EMAIL || 'profesional@consultorio.com';
  const password = process.env.ADMIN_PASSWORD || 'CambiarPassword123!';
  const fullName = process.env.ADMIN_NAME || 'Lic. Crocco';

  const existing = await prisma.user.findUnique({ where: { email } });
  if (!existing) {
    const passwordHash = await bcrypt.hash(password, 10);
    await prisma.user.create({
      data: {
        email,
        passwordHash,
        fullName,
        role: 'PROFESSIONAL',
        emailVerified: true,
        matricula: 'M.P. 4919',
      },
    });
    console.log(`Usuario administrador creado: ${email}`);
  } else {
    console.log(`Usuario administrador ya existe: ${email}`);
  }

  // Disponibilidad por defecto: Lunes a Viernes 09:00 - 18:00
  const rulesCount = await prisma.availabilityRule.count();
  if (rulesCount === 0) {
    const defaultDays = [1, 2, 3, 4, 5];
    for (const dayOfWeek of defaultDays) {
      await prisma.availabilityRule.create({
        data: {
          dayOfWeek,
          startTime: '09:00',
          endTime: '18:00',
          slotMinutes: 50,
          modality: 'AMBAS',
          isActive: true,
        },
      });
    }
    console.log('Reglas de disponibilidad iniciales creadas (Lun-Vie 09:00 a 18:00).');
  }
}

main()
  .catch((err) => {
    console.error('Error en seed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
