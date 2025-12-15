import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const adminEmail = 'admin@example.com'
  
  // Check if admin exists
  const existingAdmin = await prisma.user.findUnique({
    where: { email: adminEmail }
  })

  if (!existingAdmin) {
    const admin = await prisma.user.create({
      data: {
        email: adminEmail,
        name: 'Admin User',
        role: 'admin',
        emailVerified: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      }
    })
    console.log(`Created admin user: ${admin.email}`)
    
    // Create a technician
    const tech = await prisma.user.create({
      data: {
        email: 'tech@example.com',
        name: 'Tech User',
        role: 'tech',
        emailVerified: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      }
    })
    console.log(`Created tech user: ${tech.email}`)

  } else {
    console.log('Admin user already exists')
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

