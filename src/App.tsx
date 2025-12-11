import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import ServiceRapide from './pages/ServiceRapide'
import History from './pages/History'
import Settings from './pages/Settings'
import CarsPage from './pages/Cars'
import ClientsPage from './pages/Clients'
import { StoreProvider } from './context/StoreContext'

function App() {
  return (
    <StoreProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="service-rapide" element={<ServiceRapide />} />
            <Route path="historique" element={<History />} />
            <Route path="vehicules" element={<CarsPage />} />
          <Route path="clients" element={<ClientsPage />} />
            <Route path="reglages" element={<Settings />} />
          </Route>
        </Routes>
      </Router>
    </StoreProvider>
  )
}

export default App
