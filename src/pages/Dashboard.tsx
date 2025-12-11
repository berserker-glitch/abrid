import {
  CarFront,
  CircleDollarSign,
  MessageSquareText,
  Clock,
  CheckCircle2,
  AlertCircle,
  MoreHorizontal,
} from 'lucide-react'
import { Card, CardContent } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { useStore } from '../context/StoreContext'
import { Link } from 'react-router-dom'

export default function Dashboard() {
  const { data, kpis, getCarByMatricule } = useStore()
  
  // Take only the last 5 logs for the dashboard
  const recentLogs = data.logs.slice(0, 5)

  const KPI_CARDS = [
    {
      label: 'Recette du jour',
      value: `${kpis.dailyRevenue.toLocaleString()} DH`,
      icon: CircleDollarSign,
      trend: '+12%', // This would ideally be calculated against yesterday
      trendUp: true,
    },
    {
      label: 'Voitures en cours',
      value: kpis.activeCars.toString(),
      icon: CarFront,
      trend: '-1',
      trendUp: false,
    },
    {
      label: 'Rappels SMS',
      value: kpis.pendingReminders.toString(),
      icon: MessageSquareText,
      trend: 'Pending',
      trendUp: true,
    },
  ]

  return (
    <div className="p-6 md:p-8 space-y-8 max-w-7xl mx-auto">
      {/* Hero Section */}
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold text-white tracking-tight">
          Salam, Garage Mouhcine
        </h1>
        <p className="text-zinc-400">
          Voici ce qui se passe dans votre atelier aujourd'hui.
        </p>
      </div>

      <div className="space-y-8">
        {/* KPI Section */}
        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {KPI_CARDS.map((card) => {
            const Icon = card.icon
            return (
              <Card key={card.label} className="hover:border-zinc-700 transition-colors">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-2 bg-zinc-900 rounded-lg border border-zinc-800 text-zinc-400">
                      <Icon size={20} />
                    </div>
                    <Badge
                      variant={card.trendUp ? 'success' : 'destructive'}
                      className="text-xs px-2 py-0.5"
                    >
                      {card.trend}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-zinc-500 text-xs font-semibold uppercase tracking-wider mb-1">
                      {card.label}
                    </p>
                    <div className="text-3xl font-bold text-white tracking-tight">
                      {card.value}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </section>

        {/* Recent Logs Table */}
        <section className="border border-zinc-800 rounded-xl overflow-hidden bg-[#09090b]">
          <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800">
            <h2 className="text-lg font-bold text-white">Derniers logs</h2>
            <Link to="/historique">
              <Button variant="ghost" size="sm" className="text-zinc-400 h-8">
                Voir tout
              </Button>
            </Link>
          </div>
          <div className="overflow-x-auto">
            {recentLogs.length === 0 ? (
               <div className="p-8 text-center text-zinc-500">
                  Aucun log pour le moment.
               </div>
            ) : (
            <table className="w-full text-sm text-left">
              <thead className="bg-zinc-900/50 text-zinc-500 border-b border-zinc-800">
                <tr>
                  <th className="px-6 py-3 font-medium">Matricule</th>
                  <th className="px-6 py-3 font-medium">Voiture</th>
                  <th className="px-6 py-3 font-medium">Service</th>
                  <th className="px-6 py-3 font-medium">Heure</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800">
                {recentLogs.map((log) => (
                  <tr
                    key={log.id}
                    className="group hover:bg-zinc-900/50 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <span className="font-mono text-white font-medium">
                        {log.matricule}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-zinc-300">
                      {(() => {
                        const car = getCarByMatricule(log.matricule)
                        return car ? `${car.make} ${car.model}` : '—'
                      })()}
                    </td>
                    <td className="px-6 py-4 text-zinc-300">
                      {log.service}
                    </td>
                    <td className="px-6 py-4 font-mono text-zinc-500">
                      {new Date(log.date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="px-6 py-4">
                       <Badge
                            variant={
                                log.status === 'Terminé' ? 'success' :
                                log.status === 'En cours' ? 'secondary' : 'warning'
                            }
                            className="gap-1.5 px-2.5 py-1 text-xs font-medium border border-transparent"
                        >
                        {log.status === 'Terminé' && <CheckCircle2 size={12} />}
                        {log.status === 'En cours' && <Clock size={12} />}
                        {log.status === 'En attente' && <AlertCircle size={12} />}
                        {log.status}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-zinc-500 hover:text-white">
                        <MoreHorizontal size={16} />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
