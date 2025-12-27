import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Start seeding ...')

  // 1. Countries
  const countries = [
    {
      name: 'Chile',
      iso_code: 'CL',
      default_currency: 'CLP',
      vat_default: true,
      vat_percentage: 19.0,
    },
    {
      name: 'USA',
      iso_code: 'US',
      default_currency: 'USD',
      vat_default: false,
      vat_percentage: 0.0,
    },
    {
      name: 'Uruguay',
      iso_code: 'UY',
      default_currency: 'USD',
      vat_default: false, // Opcional according to spec, defaulting to false for now or logic handled in app
      vat_percentage: 22.0, // Standard VAT in Uruguay is 22%
    },
  ]

  for (const c of countries) {
    const country = await prisma.country.upsert({
      where: { iso_code: c.iso_code },
      update: {},
      create: c,
    })
    console.log(`Created country with id: ${country.id}`)
  }

  // 2. Categories
  const categories = [
    { name: 'Desarrollo Web', description: 'Sitios corporativos, landing pages, web apps' },
    { name: 'Soporte & Mantención', description: 'Mantenimiento técnico y actualizaciones' },
    { name: 'SEO', description: 'Optimización para motores de búsqueda' },
    { name: 'Hosting', description: 'Servicios de alojamiento y dominio' },
  ]

  for (const cat of categories) {
    // We check by name for seed idempotency, though name is not unique constraint in schema, 
    // for seeding it's good practice. But here to keep it simple we can just create if not exists
    // or maybe just create. 
    // To allow re-running seed without duplicates, we need unique identifier. 
    // Let's assume we just create them if the table is empty or we queried them first.
    // For now, let's use findFirst to avoid duplicates on basic name match
    const existing = await prisma.category.findFirst({ where: { name: cat.name }})
    if (!existing) {
      const category = await prisma.category.create({
        data: cat,
      })
      console.log(`Created category with id: ${category.id}`)
    } else {
        console.log(`Category ${cat.name} already exists`)
    }
  }

  console.log('Seeding finished.')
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
