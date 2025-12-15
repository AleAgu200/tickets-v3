import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const technicians = []
  for (let i = 1; i <= 10; i++) {
    technicians.push({
      email: `technician${i}@example.com`,
      name: `Technician ${i}`,
      role: 'tech',
      emailVerified: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    })
  }

  console.log('Seeding 10 technicians...')
  for (const tech of technicians) {
    const existing = await prisma.user.findUnique({ where: { email: tech.email } })
    if (!existing) {
      await prisma.user.create({ data: tech })
      console.log(`Created ${tech.email}`)
    } else {
      console.log(`Skipped ${tech.email} (already exists)`)
    }
  }
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })

