import {
  Gauge,
  History,
  Settings,
  Wrench,
  PlusSquare,
  Menu,
  Car,
  Users,
} from 'lucide-react'
import { Link, useLocation, Outlet } from 'react-router-dom'
import { useState } from 'react'
import { Button } from './ui/Button'
import AddServiceModal from './AddServiceModal'

const navItems = [
  { label: 'Dashboard', icon: Gauge, path: '/' },
  { label: 'Service Rapide', icon: Wrench, path: '/service-rapide' },
  { label: 'Véhicules', icon: Car, path: '/vehicules' },
  { label: 'Clients', icon: Users, path: '/clients' },
  { label: 'Historique', icon: History, path: '/historique' },
  { label: 'Réglages', icon: Settings, path: '/reglages' },
]

export default function Layout() {
  const location = useLocation()
  const [showAddService, setShowAddService] = useState(false)
  const [defaultService, setDefaultService] = useState<string | undefined>(undefined)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const isActive = (path: string) => location.pathname === path

  const handleOpenService = (serviceType?: string) => {
    setDefaultService(serviceType)
    setShowAddService(true)
  }

  const handleCloseService = () => {
    setShowAddService(false)
    setDefaultService(undefined)
  }

  return (
    <div className="min-h-screen bg-gunmetal-900 text-gray-100 flex flex-col md:flex-row font-sans">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-72 bg-[#09090b] border-r border-zinc-800 flex-col sticky top-0 h-screen z-40">
        <div className="px-8 py-8">
          <div className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <div className="w-8 h-8 bg-orange-600 rounded-lg flex items-center justify-center text-white">
              <Wrench size={18} strokeWidth={3} />
            </div>
            <span>ABRID<span className="text-zinc-500 font-normal">PRO</span></span>
          </div>
        </div>
        
        <nav className="flex-1 px-4 space-y-2">
          {navItems.map(({ label, icon: Icon, path }) => (
            <Link key={path} to={path}>
              <button
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 group relative ${
                  isActive(path)
                    ? 'bg-zinc-900 text-white'
                    : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/50'
                }`}
              >
                <Icon
                  size={20}
                  strokeWidth={2}
                  className={isActive(path) ? 'text-orange-500' : 'group-hover:text-zinc-300 transition-colors'}
                />
                <span>{label}</span>
              </button>
            </Link>
          ))}
        </nav>

        <div className="p-6 border-t border-zinc-800">
          <Button
            onClick={() => handleOpenService()}
            className="w-full bg-white text-black hover:bg-zinc-200 shadow-none font-bold"
          >
            <PlusSquare size={18} className="mr-2" />
            Nouveau Service
          </Button>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="md:hidden sticky top-0 z-40 bg-[#09090b]/90 backdrop-blur-md border-b border-zinc-800 px-4 py-3 flex items-center justify-between">
        <div className="text-lg font-bold tracking-tight text-white flex items-center gap-2">
            <div className="w-7 h-7 bg-orange-600 rounded-md flex items-center justify-center text-white">
              <Wrench size={16} strokeWidth={3} />
            </div>
            <span>ABRID<span className="text-zinc-500 font-normal">PRO</span></span>
        </div>
        <Button size="sm" variant="ghost" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
           <Menu className="text-zinc-400" />
        </Button>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-x-hidden overflow-y-auto pb-24 md:pb-0 relative bg-[#09090b]">
         <Outlet context={{ openAddService: handleOpenService }} />
      </main>

      {/* Mobile Floating Action Button (FAB) */}
      <div className="md:hidden fixed bottom-20 right-4 z-50">
        <Button
          onClick={() => handleOpenService()}
          size="icon"
          className="h-14 w-14 rounded-full bg-orange-600 hover:bg-orange-500 shadow-lg shadow-black/40"
        >
          <PlusSquare size={24} />
        </Button>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-[#09090b] border-t border-zinc-800 z-50 pb-safe">
        <div className="flex justify-around items-center h-16 px-2">
          {navItems.map(({ label, icon: Icon, path }) => (
             <Link key={path} to={path} className="flex-1">
              <div
                className={`flex flex-col items-center justify-center gap-1 h-full py-2 transition-colors ${
                  isActive(path) ? 'text-orange-500' : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                <Icon size={22} strokeWidth={isActive(path) ? 2.5 : 2} />
                <span className="text-[10px] font-medium tracking-wide">
                  {label}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </nav>

      <AddServiceModal 
        open={showAddService} 
        onClose={handleCloseService} 
        defaultService={defaultService}
      />
    </div>
  )
}
