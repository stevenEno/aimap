import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { ToolMapPage } from '@/pages/ToolMapPage'
import { ExamplesPage } from '@/pages/ExamplesPage'

export function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-bg-primary text-text-primary">
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: 'var(--color-bg-card)',
              color: 'var(--color-text-primary)',
              border: '1px solid var(--color-border)',
            },
          }}
        />

        <header className="border-b border-border bg-bg-secondary/60 backdrop-blur sticky top-0 z-30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-text-primary">AI Tool Map 🗺️</h1>
              <p className="text-text-muted text-sm mt-0.5">
                Discover AI tools and share how you use them
              </p>
            </div>
            <nav className="flex gap-1">
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  `px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-accent-chat/20 text-accent-chat'
                      : 'text-text-secondary hover:text-text-primary'
                  }`
                }
              >
                Tools
              </NavLink>
              <NavLink
                to="/examples"
                className={({ isActive }) =>
                  `px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-accent-chat/20 text-accent-chat'
                      : 'text-text-secondary hover:text-text-primary'
                  }`
                }
              >
                Examples
              </NavLink>
            </nav>
          </div>
        </header>

        <Routes>
          <Route path="/" element={<ToolMapPage />} />
          <Route path="/examples" element={<ExamplesPage />} />
        </Routes>
      </div>
    </BrowserRouter>
  )
}
