import { AnimatePresence, motion } from 'framer-motion'
import { X, User, Clock } from 'lucide-react'
import { Badge } from './ui/Badge'
import { Button } from './ui/Button'
import type { Car, Client, Log } from '../context/StoreContext'

type Props = {
  open: boolean
  onClose: () => void
  car?: Car
  client?: Client
  logs: Log[]
}

export function CarHistoryDrawer({ open, onClose, car, client, logs }: Props) {
  const mileages = logs.map((l) => l.mileageAtService || 0)
  const min = mileages.length ? Math.min(...mileages, car?.mileage ?? 0) : car?.mileage ?? 0
  const visits = logs.length

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50">
          <motion.div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          <motion.div
            className="absolute right-0 top-0 h-full w-full max-w-xl bg-[#0b0b0c] border-l border-zinc-800 shadow-2xl flex flex-col"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 260, damping: 25 }}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800">
              <div>
                <p className="text-xs uppercase text-zinc-500 font-semibold">Historique véhicule</p>
                <h3 className="text-xl font-bold text-white">{car?.matricule || '—'}</h3>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={onClose}
                className="text-zinc-400 hover:text-white"
              >
                <X size={18} />
              </Button>
            </div>

            <div className="p-6 space-y-4 overflow-y-auto pb-24">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-lg border border-zinc-800 bg-zinc-900/40">
                  <p className="text-xs uppercase text-zinc-500 font-semibold">Propriétaire</p>
                  <div className="flex items-center gap-2 mt-2 text-white font-semibold">
                    <User size={16} className="text-zinc-500" />
                    <span>{client?.name || 'Inconnu'}</span>
                  </div>
                  <p className="text-sm text-zinc-500">{client?.phone || '—'}</p>
                </div>
                <div className="p-4 rounded-lg border border-zinc-800 bg-zinc-900/40">
                  <p className="text-xs uppercase text-zinc-500 font-semibold">Modèle</p>
                  <p className="text-white font-semibold mt-2">{car ? `${car.make} ${car.model}` : '—'}</p>
                  <p className="text-sm text-zinc-500">
                    Créé le {car ? new Date(car.createdAt).toLocaleDateString() : '—'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="p-3 rounded-lg border border-zinc-800 bg-zinc-900/40">
                  <p className="text-xs uppercase text-zinc-500 font-semibold">Km actuel</p>
                  <p className="text-lg font-mono text-white">{(car?.mileage ?? 0).toLocaleString()} km</p>
                </div>
                <div className="p-3 rounded-lg border border-zinc-800 bg-zinc-900/40">
                  <p className="text-xs uppercase text-zinc-500 font-semibold">Km min</p>
                  <p className="text-lg font-mono text-white">{min.toLocaleString()} km</p>
                </div>
                <div className="p-3 rounded-lg border border-zinc-800 bg-zinc-900/40">
                  <p className="text-xs uppercase text-zinc-500 font-semibold">Visites</p>
                  <p className="text-lg font-mono text-white">{visits}</p>
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-xs uppercase text-zinc-500 font-semibold">Historique des services</p>
                {logs.length === 0 && (
                  <div className="text-sm text-zinc-500 bg-zinc-900/40 border border-zinc-800 rounded-lg p-3">
                    Aucun service enregistré pour ce véhicule.
                  </div>
                )}
                {logs.map((log) => (
                  <div
                    key={log.id}
                    className="p-3 rounded-lg border border-zinc-800 bg-zinc-900/40 flex items-center justify-between"
                  >
                    <div>
                      <p className="text-white font-semibold">{log.service}</p>
                      <p className="text-xs text-zinc-500 flex items-center gap-1">
                        <Clock size={12} />
                        {new Date(log.date).toLocaleDateString()} {new Date(log.date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                      <p className="text-xs text-zinc-500">
                        Km: {log.mileageAtService?.toLocaleString?.() ?? log.mileageAtService ?? '—'}
                      </p>
                    </div>
                    <Badge
                      variant={
                        log.status === 'Terminé'
                          ? 'success'
                          : log.status === 'En cours'
                          ? 'secondary'
                          : 'warning'
                      }
                      className="text-xs px-2 py-1"
                    >
                      {log.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}

