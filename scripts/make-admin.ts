import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const email = process.argv[2]
  if (!email) {
    console.error('Please provide an email address')
    process.exit(1)
  }

  const user = await prisma.user.findUnique({
    where: { email }
  })

  if (!user) {
    console.error(`User with email ${email} not found`)
    process.exit(1)
  }

  const updatedUser = await prisma.user.update({
    where: { email },
    data: { role: 'admin' }
  })

  console.log(`User ${updatedUser.email} is now an admin`)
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

