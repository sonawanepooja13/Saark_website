// Development only: shows one plant scene at a time, to check it and to photograph its poster.
import { createRoot } from 'react-dom/client'
import HowItWorks from '../../src/motion/plant/HowItWorks'
import '../../src/index.css'
import '../../src/motion/motion.css'
import '../../src/site.css'
const root = createRoot(document.getElementById('root')!)
Object.assign(window, { show: (id: string) => root.render(<HowItWorks key={id} id={id} />) })
