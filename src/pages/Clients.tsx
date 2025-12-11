import { useMemo, useState } from 'react'
import { Search, Phone, User, Car as CarIcon } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { Badge } from '../components/ui/Badge'
import { useStore } from '../context/StoreContext'

export default function ClientsPage() {
  const { data } = useStore()
  const [search, setSearch] = useState('')

  const clients = useMemo(() => {
    const term = search.toLowerCase()
    return data.clients.filter(
      (c) =>
        c.name.toLowerCase().includes(term) ||
        c.phone.toLowerCase().includes(term),
    )
  }, [data.clients, search])

  const carsByClient = useMemo(() => {
    const map: Record<string, { cars: string[]; mileage: number }> = {}
    data.cars.forEach((car) => {
      if (!map[car.clientId]) map[car.clientId] = { cars: [], mileage: 0 }
      map[car.clientId].cars.push(`${car.make} ${car.model} (${car.matricule})`)
      map[car.clientId].mileage = Math.max(map[car.clientId].mileage, car.mileage)
    })
    return map
  }, [data.cars])

  const visitsByClient = useMemo(() => {
    const map: Record<string, number> = {}
    data.logs.forEach((log) => {
      const car = data.cars.find((c) => c.matricule === log.matricule)
      if (car) {
        map[car.clientId] = (map[car.clientId] || 0) + 1
      }
    })
    return map
  }, [data.logs, data.cars])

  return (
    <div className="p-6 md:p-8 space-y-8 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Clients</h1>
          <p className="text-zinc-400">Profils et véhicules associés.</p>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={20} />
        <Input
          placeholder="Rechercher par nom ou téléphone..."
          className="pl-10 bg-zinc-900 border-zinc-800"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {clients.map((client) => {
          const cars = carsByClient[client.id]?.cars || []
          const mileage = carsByClient[client.id]?.mileage || 0
          const visits = visitsByClient[client.id] || 0
          return (
            <Card key={client.id} className="border-zinc-800 bg-[#0b0b0c] hover:border-zinc-700 transition">
              <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-3">
                <div className="space-y-1.5">
                  <CardTitle className="text-xl text-white flex items-center gap-2">
                    <User size={18} className="text-zinc-500" />
                    {client.name}
                  </CardTitle>
                  <div className="text-sm text-zinc-500 flex items-center gap-2">
                    <Phone size={14} /> {client.phone || '—'}
                  </div>
                </div>
                <Badge variant="outline" className="bg-zinc-900 border-zinc-800">
                  {new Date(client.createdAt).toLocaleDateString()}
                </Badge>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="grid grid-cols-3 gap-3">
                  <div className="p-3 rounded-lg border border-zinc-800 bg-zinc-900/40">
                    <p className="text-xs uppercase text-zinc-500 font-semibold">Véhicules</p>
                    <p className="text-lg font-bold text-white">{cars.length}</p>
                  </div>
                  <div className="p-3 rounded-lg border border-zinc-800 bg-zinc-900/40">
                    <p className="text-xs uppercase text-zinc-500 font-semibold">Visites</p>
                    <p className="text-lg font-bold text-white">{visits}</p>
                  </div>
                  <div className="p-3 rounded-lg border border-zinc-800 bg-zinc-900/40">
                    <p className="text-xs uppercase text-zinc-500 font-semibold">Km max</p>
                    <p className="text-lg font-mono text-white">{mileage.toLocaleString()} km</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-xs uppercase text-zinc-500 font-semibold">Véhicules</p>
                  {cars.length === 0 && (
                    <p className="text-sm text-zinc-600">Aucun véhicule associé.</p>
                  )}
                  {cars.map((c) => (
                    <div key={c} className="flex items-center gap-2 text-sm text-zinc-200">
                      <CarIcon size={14} className="text-zinc-500" />
                      <span>{c}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}



