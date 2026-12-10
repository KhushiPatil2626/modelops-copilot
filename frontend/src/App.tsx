import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Shell from '@/components/layout/Shell'
import Dashboard from '@/pages/Dashboard'
import Models from '@/pages/Models'
import Experiments from '@/pages/Experiments'
import Copilot from '@/pages/Copilot'
import Monitoring from '@/pages/Monitoring'
import Pipelines from '@/pages/Pipelines'
import Settings from '@/pages/Settings'
import NotFound from '@/pages/NotFound'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Shell />}>
          <Route index element={<Dashboard />} />
          <Route path="models" element={<Models />} />
          <Route path="experiments" element={<Experiments />} />
          <Route path="copilot" element={<Copilot />} />
          <Route path="monitoring" element={<Monitoring />} />
          <Route path="pipelines" element={<Pipelines />} />
          <Route path="settings" element={<Settings />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
