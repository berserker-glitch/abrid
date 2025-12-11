import fs from 'fs'
import path from 'path'
import crypto from 'crypto'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const DB_FILE = path.join(__dirname, '..', 'db.json')

const firstNames = [
  'Yasser', 'Fatima', 'Mohamed', 'Amina', 'Khalid', 'Hajar', 'Soufiane',
  'Imane', 'Rachid', 'Othmane', 'Sara', 'Nabil', 'Asmae', 'Hamza', 'Manal',
  'Mouna', 'Youssef', 'Ikram', 'Karim',
]

const lastNames = [
  'El Idrissi', 'Bennani', 'Fassi', 'Alaoui', 'El Haj', 'Chakiri', 'Brahimi',
  'Zerhouni', 'Moutawakil', 'Belkadi', 'Amrani', 'Ouazzani', 'Tazi', 'Skalli',
  'Jabri', 'Berrada', 'El Ghazi', 'Lamrani', 'El Fahssi',
]

const makes = [
  ['Dacia', 'Dokker'], ['Dacia', 'Logan'], ['Renault', 'Clio'], ['Peugeot', '301'],
  ['Peugeot', 'Partner'], ['Citroën', 'Berlingo'], ['Fiat', 'Doblo'], ['VW', 'Caddy'],
  ['Hyundai', 'i20'], ['Kia', 'Rio'], ['Toyota', 'Corolla'], ['Ford', 'Transit'],
  ['Mercedes', 'Vito'], ['Nissan', 'Navara'], ['Isuzu', 'D-Max'], ['Opel', 'Combo'],
  ['Skoda', 'Octavia'], ['Seat', 'Ibiza'], ['Audi', 'A3'], ['BMW', '320d'],
]

const services = [
  { label: 'Vidange', price: 350 },
  { label: 'Freins', price: 600 },
  { label: 'Pneus', price: 800 },
  { label: 'Distribution', price: 2400 },
  { label: 'Diagnostic', price: 300 },
  { label: 'Climatisation', price: 450 },
]

const rand = (max) => Math.floor(Math.random() * max)
const pick = (arr) => arr[rand(arr.length)]

function randomPhone() {
  return `06 ${rand(9)}${rand(9)} ${rand(9)}${rand(9)} ${rand(9)}${rand(9)}`
}

function randomMatricule() {
  const left = 10000 + rand(90000)
  const region = 1 + rand(15)
  const letters = ['أ', 'ب', 'ج', 'د', 'هـ', 'و', 'ز']
  return `${left} ${pick(letters)} ${region}`
}

function generateData() {
  const clients = []
  const cars = []
  const logs = []

  for (let i = 0; i < 19; i++) {
    const name = `${pick(firstNames)} ${pick(lastNames)}`
    const clientId = crypto.randomUUID()
    clients.push({
      id: clientId,
      name,
      phone: randomPhone(),
      createdAt: new Date(Date.now() - rand(90) * 86400000).toISOString(),
    })

    // 1-2 cars per client
    const carCount = 1 + rand(2)
    for (let j = 0; j < carCount; j++) {
      const matricule = randomMatricule()
      const [make, model] = pick(makes)
      const mileage = 20000 + rand(250000)
      cars.push({
        matricule,
        clientId,
        make,
        model,
        mileage,
        createdAt: new Date(Date.now() - rand(60) * 86400000).toISOString(),
      })

      // 2-5 logs per car
      const logCount = 2 + rand(4)
      let currentMileage = mileage - rand(15000)
      for (let k = 0; k < logCount; k++) {
        currentMileage += rand(5000)
        const service = pick(services)
        const date = new Date(Date.now() - rand(40) * 86400000)
        logs.push({
          id: crypto.randomUUID(),
          matricule,
          service: service.label,
          status: ['En cours', 'Terminé', 'En attente'][rand(3)],
          date: date.toISOString(),
          price: service.price,
          mileageAtService: currentMileage,
        })
      }
    }
  }

  return { clients, cars, logs }
}

function main() {
  const data = generateData()
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2))
  console.log(`Seeded ${data.clients.length} clients, ${data.cars.length} cars, ${data.logs.length} logs into db.json`)
}

main()

