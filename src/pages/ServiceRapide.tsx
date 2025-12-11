import { Wrench, Clock, AlertTriangle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { useOutletContext } from 'react-router-dom'

type LayoutContext = {
  openAddService: (serviceType?: string) => void
}

export default function ServiceRapide() {
  const { openAddService } = useOutletContext<LayoutContext>()

  return (
    <div className="p-6 md:p-8 space-y-8 animate-in fade-in zoom-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
           <p className="text-zinc-500 font-bold uppercase tracking-widest text-xs mb-1">
            Opérations
          </p>
          <h1 className="text-4xl font-black text-white uppercase tracking-tight">
            Service Rapide
          </h1>
        </div>
        <Button onClick={() => openAddService()}>
          <Clock className="mr-2 h-5 w-5" />
          Nouveau Ticket
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {['Vidange', 'Pneus', 'Freins', 'Batterie', 'Climatisation', 'Diagnostic'].map((service) => (
          <Card 
            key={service} 
            variant="default" 
            className="group cursor-pointer hover:border-orange-500/50 transition-colors"
            onClick={() => openAddService(service)}
          >
            <CardHeader>
              <Wrench className="w-10 h-10 text-zinc-600 group-hover:text-orange-500 transition-colors mb-2" />
              <CardTitle>{service}</CardTitle>
              <CardDescription>Action rapide</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-zinc-400">Démarrer une intervention pour {service.toLowerCase()}.</p>
            </CardContent>
          </Card>
        ))}
      </div>

       <div className="bg-orange-500/10 border border-orange-500/20 rounded-xl p-6 flex items-start gap-4">
        <AlertTriangle className="text-orange-500 shrink-0 mt-1" />
        <div>
          <h4 className="font-bold text-orange-400 text-lg">Note Technique</h4>
          <p className="text-zinc-400 mt-1">
            La mise à jour du système de diagnostic est prévue pour ce soir à 22h00.
          </p>
        </div>
      </div>
    </div>
  )
}
