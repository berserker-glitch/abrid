import { useMemo, useState } from 'react'
import { Search, Plus, Car as CarIcon, User, X } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { useStore } from '../context/StoreContext'
import { Badge } from '../components/ui/Badge'
import { CarHistoryDrawer } from '../components/CarHistoryDrawer'

export default function CarsPage() {
  const { data, getClientById } = useStore()
  const [searchTerm, setSearchTerm] = useState('')
  const [showCreate, setShowCreate] = useState(false)
  const [clientName, setClientName] = useState('')
  const [clientPhone, setClientPhone] = useState('')
  const [matricule, setMatricule] = useState('')
  const [make, setMake] = useState('')
  const [model, setModel] = useState('')
  const [mileage, setMileage] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [selectedMatricule, setSelectedMatricule] = useState<string | null>(null)
  const { createClientAndCar } = useStore()

  const filteredCars = data.cars.filter(car => 
    car.matricule.toLowerCase().includes(searchTerm.toLowerCase()) ||
    car.make.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const selectedCar = useMemo(
    () => data.cars.find(c => c.matricule === selectedMatricule),
    [data.cars, selectedMatricule],
  )
  const selectedClient = useMemo(
    () => (selectedCar ? getClientById(selectedCar.clientId) : undefined),
    [selectedCar, getClientById],
  )
  const selectedLogs = useMemo(
    () => (selectedMatricule ? data.logs.filter(l => l.matricule === selectedMatricule) : []),
    [data.logs, selectedMatricule],
  )

  const handleCreate = async () => {
    setError(null)
    if (!matricule.trim() || !make.trim() || !model.trim() || !clientName.trim()) {
      setError('Champs requis manquants')
      return
    }
    setLoading(true)
    try {
      await createClientAndCar(
        { name: clientName.trim(), phone: clientPhone.trim() },
        { matricule: matricule.trim(), make: make.trim(), model: model.trim(), mileage: parseInt(mileage) || 0 }
      )
      setShowCreate(false)
      setClientName('')
      setClientPhone('')
      setMatricule('')
      setMake('')
      setModel('')
      setMileage('')
    } catch (e: any) {
      setError(e?.message || 'Erreur lors de la création')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-6 md:p-8 space-y-8 animate-in fade-in duration-500 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Véhicules</h1>
          <p className="text-zinc-400">Gérez votre flotte et vos clients.</p>
        </div>
        <Button className="bg-orange-600 hover:bg-orange-500" onClick={() => setShowCreate(true)}>
          <Plus size={20} className="mr-2" />
          Nouveau Client
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={20} />
        <Input 
          placeholder="Rechercher par matricule ou marque..." 
          className="pl-10 bg-zinc-900 border-zinc-800"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCars.map(car => {
          const client = getClientById(car.clientId)
          const historyCount = data.logs.filter(l => l.matricule === car.matricule).length

          return (
            <Card key={car.matricule} className="border-zinc-800 bg-[#09090b] hover:border-zinc-700 transition-all">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <div className="bg-zinc-900 p-2 rounded-lg border border-zinc-800">
                    <CarIcon size={24} className="text-zinc-400" />
                  </div>
                  <Badge variant="outline" className="font-mono bg-zinc-900 border-zinc-800">
                    {car.matricule}
                  </Badge>
                </div>
                <CardTitle className="mt-4 text-xl">{car.make} {car.model}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3 text-sm text-zinc-400">
                  <User size={16} />
                  <span>{client?.name || 'Client Inconnu'}</span>
                </div>
                
                <div className="grid grid-cols-2 gap-4 py-4 border-t border-b border-zinc-800/50">
                  <div>
                    <p className="text-xs text-zinc-500 uppercase font-bold">Kilométrage</p>
                    <p className="text-lg font-mono text-white">{car.mileage.toLocaleString()} km</p>
                  </div>
                  <div>
                    <p className="text-xs text-zinc-500 uppercase font-bold">Interventions</p>
                    <p className="text-lg font-mono text-white">{historyCount}</p>
                  </div>
                </div>

                <Button
                  variant="outline"
                  fullWidth
                  className="text-zinc-300 hover:text-white"
                  onClick={() => setSelectedMatricule(car.matricule)}
                >
                  Voir l'historique
                </Button>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Create Client + Car Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowCreate(false)} />
          <div className="relative w-full max-w-xl bg-[#0b0b0c] border border-zinc-800 rounded-2xl shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-white">Nouveau client & véhicule</h3>
                <p className="text-sm text-zinc-400">Associer une voiture à un client.</p>
              </div>
              <Button variant="ghost" size="icon" onClick={() => setShowCreate(false)} className="text-zinc-400 hover:text-white">
                <X size={18} />
              </Button>
            </div>

            {error && <div className="text-sm text-red-400 bg-red-500/10 border border-red-500/30 rounded-lg p-2">{error}</div>}

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs uppercase text-zinc-500 font-semibold">Nom Client</label>
                <Input value={clientName} onChange={(e) => setClientName(e.target.value)} placeholder="Nom complet" />
              </div>
              <div className="space-y-2">
                <label className="text-xs uppercase text-zinc-500 font-semibold">Téléphone</label>
                <Input value={clientPhone} onChange={(e) => setClientPhone(e.target.value)} placeholder="06..." />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs uppercase text-zinc-500 font-semibold">Matricule</label>
                <Input value={matricule} onChange={(e) => setMatricule(e.target.value)} placeholder="12345 ب 6" />
              </div>
              <div className="space-y-2">
                <label className="text-xs uppercase text-zinc-500 font-semibold">Kilométrage</label>
                <Input type="number" value={mileage} onChange={(e) => setMileage(e.target.value)} placeholder="120000" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs uppercase text-zinc-500 font-semibold">Marque</label>
                <Input value={make} onChange={(e) => setMake(e.target.value)} placeholder="Dacia" />
              </div>
              <div className="space-y-2">
                <label className="text-xs uppercase text-zinc-500 font-semibold">Modèle</label>
                <Input value={model} onChange={(e) => setModel(e.target.value)} placeholder="Dokker" />
              </div>
            </div>

            <Button onClick={handleCreate} fullWidth className="bg-orange-600 hover:bg-orange-500" disabled={loading}>
              {loading ? 'Création...' : 'Créer'}
            </Button>
          </div>
        </div>
      )}

      <CarHistoryDrawer
        open={!!selectedMatricule}
        onClose={() => setSelectedMatricule(null)}
        car={selectedCar}
        client={selectedClient}
        logs={selectedLogs}
      />
    </div>
  )
}

