import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'

export type Client = {
  id: string
  name: string
  phone: string
  createdAt: string
}

export type Car = {
  matricule: string
  clientId: string
  make: string
  model: string
  mileage: number
  createdAt: string
}

export type Log = {
  id: string
  matricule: string
  service: string
  status: 'En cours' | 'Terminé' | 'En attente'
  date: string
  price: number
  mileageAtService: number
}

type Database = {
  clients: Client[]
  cars: Car[]
  logs: Log[]
}

type StoreContextType = {
  data: Database
  isLoading: boolean
  createClientAndCar: (client: Omit<Client, 'id' | 'createdAt'>, car: Omit<Car, 'clientId' | 'createdAt'>) => Promise<void>
  addLog: (logData: { matricule: string; service: string; price: number; newMileage: number }) => Promise<void>
  updateLogStatus: (id: string, status: Log['status']) => Promise<void>
  getCarByMatricule: (matricule: string) => Car | undefined
  getClientById: (id: string) => Client | undefined
  refreshData: () => Promise<void>
  kpis: {
    dailyRevenue: number
    activeCars: number
    pendingReminders: number
  }
}

const StoreContext = createContext<StoreContextType | undefined>(undefined)

// Use relative URL since we are on the same port now
const API_URL = '/api'

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Database>({ clients: [], cars: [], logs: [] })
  const [isLoading, setIsLoading] = useState(true)

  const refreshData = async () => {
    try {
      const res = await fetch(`${API_URL}/db`)
      if (!res.ok) throw new Error('Failed to fetch DB')
      const db = await res.json()
      setData({
        clients: db?.clients || [],
        cars: db?.cars || [],
        logs: db?.logs || [],
      })
    } catch (err) {
      console.error('Failed to fetch DB:', err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    refreshData()
  }, [])

  const createClientAndCar = async (clientData: any, carData: any) => {
    const res = await fetch(`${API_URL}/clients`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: clientData.name, phone: clientData.phone, car: carData }),
    })
    if (!res.ok) {
      const body = await res.json().catch(() => ({}))
      throw new Error(body.error || 'Impossible de créer le client/vehicule')
    }
    await refreshData()
  }

  const addLog = async (logData: any) => {
    const res = await fetch(`${API_URL}/logs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(logData),
    })
    if (!res.ok) {
      const body = await res.json().catch(() => ({}))
      throw new Error(body.error || 'Impossible d\'ajouter le service')
    }
    await refreshData()
  }

  const updateLogStatus = async (id: string, status: Log['status']) => {
    const res = await fetch(`${API_URL}/logs/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
    if (!res.ok) {
      const body = await res.json().catch(() => ({}))
      throw new Error(body.error || 'Impossible de mettre à jour le status')
    }
    await refreshData()
  }

  const getCarByMatricule = (matricule: string) => {
    return data.cars.find(c => c.matricule === matricule)
  }

  const getClientById = (id: string) => {
    return data.clients.find(c => c.id === id)
  }

  const kpis = {
    dailyRevenue: data.logs
      .filter((log) => {
        const logDate = new Date(log.date).toDateString()
        const today = new Date().toDateString()
        return logDate === today
      })
      .reduce((acc, log) => acc + (log.price || 0), 0),
    activeCars: data.logs.filter((log) => log.status === 'En cours').length,
    pendingReminders: 12, // placeholder
  }

  return (
    <StoreContext.Provider
      value={{
        data,
        isLoading,
        createClientAndCar,
        addLog,
        updateLogStatus,
        getCarByMatricule,
        getClientById,
        refreshData,
        kpis,
      }}
    >
      {children}
    </StoreContext.Provider>
  )
}

export function useStore() {
  const context = useContext(StoreContext)
  if (context === undefined) {
    throw new Error('useStore must be used within a StoreProvider')
  }
  return context
}
