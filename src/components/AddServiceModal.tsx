import { useMemo, useState, useEffect } from 'react'
import { X, Check, ChevronDown, User } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { Input } from './ui/Input'
import { Button } from './ui/Button'
import { useStore } from '../context/StoreContext'

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const LETTER_OPTIONS = ['أ', 'ب', 'ج', 'د', 'هـ', 'و', 'ز']
const SERVICE_TYPES = [
  { label: 'Vidange', value: 'Vidange', price: 300 },
  { label: 'Freins', value: 'Freins', price: 450 },
  { label: 'Pneus', value: 'Pneus', price: 800 },
  { label: 'Distribution', value: 'Distribution', price: 1500 },
]

type AddServiceModalProps = {
  open?: boolean
  onClose?: () => void
  defaultService?: string
}

type LicensePlateProps = {
  leftNumber: string
  setLeftNumber: (val: string) => void
  letter: string
  setLetter: (val: string) => void
  regionCode: string
  setRegionCode: (val: string) => void
}

function LicensePlateInput({
  leftNumber,
  setLeftNumber,
  letter,
  setLetter,
  regionCode,
  setRegionCode,
}: LicensePlateProps) {
  const platePreview = useMemo(
    () => `${leftNumber} ${letter} ${regionCode}`,
    [leftNumber, letter, regionCode],
  )

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold text-zinc-400 uppercase tracking-widest">
          Matricule
        </label>
        <div className="text-xs font-mono text-zinc-500">{platePreview}</div>
      </div>

      {/* Modern Plate Input */}
      <div className="flex h-20 rounded-xl overflow-hidden border border-zinc-700 bg-zinc-900/50 shadow-sm focus-within:ring-2 focus-within:ring-orange-500/50 transition-all">
        {/* Left Number */}
        <div className="flex-[2] relative border-r border-zinc-800">
          <input
            inputMode="numeric"
            className="w-full h-full bg-transparent text-white text-4xl font-bold text-center outline-none font-mono placeholder-zinc-700"
            value={leftNumber}
            onChange={(e) =>
              setLeftNumber(e.target.value.replace(/\D/g, '').slice(0, 5))
            }
            placeholder="12345"
          />
        </div>

        {/* Letter */}
        <div className="flex-1 relative border-r border-zinc-800 bg-zinc-900/30 flex items-center justify-center group cursor-pointer hover:bg-zinc-800/50 transition-colors">
          <select
            className="appearance-none w-full h-full bg-transparent text-white text-3xl font-bold text-center outline-none cursor-pointer font-sans z-10"
            value={letter}
            onChange={(e) => setLetter(e.target.value)}
            style={{ textAlignLast: 'center' }}
          >
            {LETTER_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
          <ChevronDown
            className="absolute bottom-2 right-2 text-zinc-600 pointer-events-none group-hover:text-zinc-400"
            size={14}
          />
        </div>

        {/* Region Code */}
        <div className="flex-1 relative">
          <input
            inputMode="numeric"
            className="w-full h-full bg-transparent text-white text-4xl font-bold text-center outline-none font-mono placeholder-zinc-700"
            value={regionCode}
            onChange={(e) =>
              setRegionCode(e.target.value.replace(/\D/g, '').slice(0, 2))
            }
            placeholder="6"
          />
          <div className="absolute top-2 right-2 text-[9px] font-bold text-zinc-600 pointer-events-none tracking-wider">
            MAROC
          </div>
        </div>
      </div>
    </div>
  )
}

function AddServiceModal({ open = false, onClose, defaultService }: AddServiceModalProps) {
  const { addLog, getCarByMatricule, createClientAndCar } = useStore()
  
  // Step State: 1 = Check Matricule, 2 = Create Client (if new), 3 = Log Service
  const [step, setStep] = useState<1 | 2 | 3>(1)
  // Form State
  const [leftNumber, setLeftNumber] = useState('')
  const [letter, setLetter] = useState('ب')
  const [regionCode, setRegionCode] = useState('')
  
  // New Client/Car Form
  const [clientName, setClientName] = useState('')
  const [clientPhone, setClientPhone] = useState('')
  const [make, setMake] = useState('')
  const [model, setModel] = useState('')
  const [mileage, setMileage] = useState('')

  // Service Form
  const [serviceType, setServiceType] = useState('Vidange')
  const [price, setPrice] = useState('300')

  // Derived matricule
  const currentMatricule = `${leftNumber} ${letter} ${regionCode}`

  // Set default service if provided
  useEffect(() => {
    if (defaultService) {
      setServiceType(defaultService)
      const s = SERVICE_TYPES.find(ser => ser.value === defaultService)
      if (s) setPrice(s.price.toString())
    }
  }, [defaultService])

  // Reset when closed
  useEffect(() => {
    if (!open) {
      setStep(1)
      setLeftNumber('')
      setRegionCode('')
      setClientName('')
      setClientPhone('')
      setMake('')
      setModel('')
      setMileage('')
    }
  }, [open])

  const checkMatricule = () => {
    if (!leftNumber || !regionCode) return
    const car = getCarByMatricule(currentMatricule)
    
    if (car) {
      setStep(3) // Skip to service logging
      setMake(car.make)
      setModel(car.model)
      // Pre-fill mileage if we had it, or prompt for new
    } else {
      setStep(2) // Go to Create Client
    }
  }

  const handleCreateClient = async () => {
    if (!clientName || !make || !model) return // Simple validation
    
    await createClientAndCar(
      { name: clientName, phone: clientPhone },
      { 
        matricule: currentMatricule, 
        make, 
        model, 
        mileage: parseInt(mileage) || 0 
      }
    )
    setStep(3) // Now go to log service
  }

  const handleLogService = async () => {
    await addLog({
      matricule: currentMatricule,
      service: serviceType,
      price: parseInt(price) || 0,
      newMileage: parseInt(mileage) || 0 // Update mileage with this visit
    })
    onClose?.()
  }

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />

          <motion.div
            initial={{ scale: 0.98, opacity: 0, y: 10 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.98, opacity: 0, y: 10 }}
            transition={{ type: 'spring', duration: 0.4, bounce: 0 }}
            className="w-full max-w-2xl bg-[#09090b] border border-zinc-800 rounded-2xl shadow-2xl relative z-10 overflow-hidden flex flex-col max-h-[90vh]"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-zinc-800">
              <div>
                <h3 className="text-xl font-bold text-white tracking-tight">
                  {step === 1 && 'Identifier le Véhicule'}
                  {step === 2 && 'Nouveau Client'}
                  {step === 3 && 'Détails du Service'}
                </h3>
                <p className="text-sm text-zinc-400 mt-1">
                  {step === 1 && 'Entrez le matricule pour commencer.'}
                  {step === 2 && 'Créez une fiche pour ce nouveau véhicule.'}
                  {step === 3 && `Service pour ${make} ${model}`}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={onClose}
                className="hover:bg-zinc-800 text-zinc-400 hover:text-white rounded-full"
              >
                <X size={20} />
              </Button>
            </div>

            {/* Content */}
            <div className="p-6 overflow-y-auto space-y-8 custom-scrollbar">
              
              {/* Step 1: Matricule Input (Always visible but disabled in later steps) */}
              <div className={step > 1 ? 'opacity-50 pointer-events-none' : ''}>
                <LicensePlateInput
                  leftNumber={leftNumber}
                  setLeftNumber={setLeftNumber}
                  letter={letter}
                  setLetter={setLetter}
                  regionCode={regionCode}
                  setRegionCode={setRegionCode}
                />
              </div>

              {step === 1 && (
                <Button 
                  onClick={checkMatricule}
                  fullWidth 
                  size="lg" 
                  className="h-14 rounded-xl text-lg bg-orange-600 hover:bg-orange-500"
                >
                  Suivant
                </Button>
              )}

              {/* Step 2: Create Client & Car */}
              {step === 2 && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label className="text-xs font-semibold text-zinc-400 uppercase">Nom Client</label>
                        <div className="relative">
                            <User className="absolute left-3 top-3 text-zinc-500" size={18} />
                            <Input value={clientName} onChange={e => setClientName(e.target.value)} className="pl-10" placeholder="Nom complet" />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs font-semibold text-zinc-400 uppercase">Téléphone</label>
                        <Input value={clientPhone} onChange={e => setClientPhone(e.target.value)} placeholder="06..." />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label className="text-xs font-semibold text-zinc-400 uppercase">Marque</label>
                        <Input value={make} onChange={e => setMake(e.target.value)} placeholder="Dacia" />
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs font-semibold text-zinc-400 uppercase">Modèle</label>
                        <Input value={model} onChange={e => setModel(e.target.value)} placeholder="Dokker" />
                    </div>
                  </div>

                  <Button onClick={handleCreateClient} fullWidth size="lg" className="bg-orange-600 hover:bg-orange-500">
                    Créer Fiche
                  </Button>
                </motion.div>
              )}

              {/* Step 3: Log Service */}
              {step === 3 && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                   <div className="space-y-2">
                      <label className="text-xs font-semibold text-zinc-400 uppercase">Kilométrage Actuel</label>
                      <Input 
                        type="number" 
                        value={mileage} 
                        onChange={e => setMileage(e.target.value)} 
                        placeholder="Ex: 120000" 
                        className="font-mono text-lg"
                      />
                  </div>

                  <div className="space-y-3">
                    <label className="text-xs font-semibold text-zinc-400 uppercase tracking-widest">
                      Type de Service
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      {SERVICE_TYPES.map((service) => (
                        <button
                          key={service.value}
                          onClick={() => {
                            setServiceType(service.value)
                            setPrice(service.price.toString())
                          }}
                          className={cn(
                            'relative w-full h-16 rounded-xl border transition-all duration-200 flex items-center justify-center group outline-none focus:ring-2 focus:ring-orange-500/50 focus:ring-offset-2 focus:ring-offset-[#09090b]',
                            serviceType === service.value
                              ? 'bg-zinc-100 border-zinc-100 text-black shadow-lg shadow-white/5'
                              : 'bg-zinc-900/50 border-zinc-800 text-zinc-400 hover:border-zinc-600 hover:text-zinc-200',
                          )}
                        >
                          <span className="text-lg font-bold">
                            {service.label}
                          </span>
                          {serviceType === service.value && (
                            <div className="absolute top-2 right-2 text-black">
                              <Check size={16} strokeWidth={3} />
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  <Button onClick={handleLogService} fullWidth size="lg" className="h-16 rounded-xl text-lg bg-orange-600 hover:bg-orange-500 text-white shadow-none">
                    Confirmer & Enregistrer
                  </Button>
                </motion.div>
              )}

            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}

export default AddServiceModal
