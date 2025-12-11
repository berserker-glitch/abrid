import { Bell, Shield, User, Globe } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/Card'
import { Button } from '../components/ui/Button'

export default function Settings() {
  return (
    <div className="p-6 md:p-8 space-y-8 animate-in fade-in duration-700">
      <div>
        <h1 className="text-4xl font-black text-white uppercase tracking-tight">
          Réglages
        </h1>
        <p className="text-gray-400 mt-2 font-medium">Configuration de l'atelier</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card>
            <CardHeader>
                <div className="flex items-center gap-3">
                    <User className="text-primary" />
                    <CardTitle>Profil Garage</CardTitle>
                </div>
                <CardDescription>Informations générales</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="space-y-2">
                    <label className="text-sm text-gray-400">Nom de l'atelier</label>
                    <input type="text" value="Garage Mouhcine" className="w-full bg-[#1a1c1f] border border-[#2f3237] rounded-lg p-3 text-white" readOnly />
                </div>
                 <div className="space-y-2">
                    <label className="text-sm text-gray-400">Responsable</label>
                    <input type="text" value="Mouhcine El Idrissi" className="w-full bg-[#1a1c1f] border border-[#2f3237] rounded-lg p-3 text-white" readOnly />
                </div>
                <Button className="w-full">Sauvegarder</Button>
            </CardContent>
        </Card>

        <div className="space-y-6">
             <Card>
                <CardHeader>
                    <CardTitle className="text-lg">Préférences</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center justify-between p-3 bg-[#1a1c1f] rounded-lg">
                        <div className="flex items-center gap-3">
                            <Bell className="text-gray-400" size={20} />
                            <span>Notifications SMS</span>
                        </div>
                         <div className="w-10 h-6 bg-primary rounded-full relative cursor-pointer">
                            <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full shadow-sm"></div>
                        </div>
                    </div>
                     <div className="flex items-center justify-between p-3 bg-[#1a1c1f] rounded-lg">
                        <div className="flex items-center gap-3">
                            <Globe className="text-gray-400" size={20} />
                            <span>Langue (Français)</span>
                        </div>
                         <Button variant="ghost" size="sm">Modifier</Button>
                    </div>
                </CardContent>
            </Card>

             <Card>
                <CardHeader>
                    <CardTitle className="text-lg text-red-400 flex items-center gap-2">
                        <Shield size={20} /> Zone Danger
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <Button variant="destructive" fullWidth>Déconnexion</Button>
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  )
}
