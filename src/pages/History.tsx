import { Search, Filter, CheckCircle2, Clock, AlertCircle, MoreHorizontal } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { useStore } from '../context/StoreContext'
import { Badge } from '../components/ui/Badge'
import { useSearchParams } from 'react-router-dom'

export default function History() {
  const { data, getCarByMatricule } = useStore()
  const [searchParams] = useSearchParams()
  const matriculeFilter = (searchParams.get('matricule') || '').toLowerCase()
  const filteredLogs = matriculeFilter
    ? data.logs.filter((log) => log.matricule.toLowerCase().includes(matriculeFilter))
    : data.logs

  return (
    <div className="p-6 md:p-8 space-y-8 animate-in slide-in-from-bottom-4 duration-500">
       <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
           <p className="text-zinc-500 font-bold uppercase tracking-widest text-xs mb-1">
            Archives
          </p>
          <h1 className="text-4xl font-black text-white uppercase tracking-tight">
            Historique
          </h1>
        </div>
        <div className="flex gap-2">
            <Button variant="outline" size="icon" className="hover:bg-zinc-800 text-zinc-400">
                <Search size={20} />
            </Button>
             <Button variant="outline" size="icon" className="hover:bg-zinc-800 text-zinc-400">
                <Filter size={20} />
            </Button>
            <Button className="bg-zinc-100 text-black hover:bg-zinc-200">
                Exporter CSV
            </Button>
        </div>
      </div>

      <Card className="border-zinc-800 bg-[#09090b]">
        <CardHeader className="border-b border-zinc-800">
            <CardTitle className="text-lg">Tous les services</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
             {filteredLogs.length === 0 ? (
                <div className="h-96 flex items-center justify-center">
                    <div className="text-center space-y-2">
                        <p className="text-2xl font-bold text-zinc-700">Aucune donnée archivée</p>
                        <p className="text-zinc-500">L'historique se remplira au fur et à mesure.</p>
                    </div>
                </div>
             ) : (
                <div className="overflow-x-auto">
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
                        {filteredLogs.map((log) => (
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
                            {new Date(log.date).toLocaleDateString()} {new Date(log.date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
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
                </div>
             )}
        </CardContent>
      </Card>
    </div>
  )
}
