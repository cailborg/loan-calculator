import { Header } from './components/Header'
import { Calculator } from './components/Calculator'
import { Footer } from './components/Footer'

function App() {
  return (
    <div className="min-h-[100dvh] bg-canvas">
      <div className="max-w-[1100px] mx-auto px-4 md:px-8 py-8 md:py-12 space-y-10">
        <Header />
        <Calculator />
        <Footer />
      </div>
    </div>
  )
}

export default App
