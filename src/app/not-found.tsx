import Link from 'next/link'
import { Button } from "@/components/ui/button"
 
export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 text-center">
      <h2 className="text-2xl font-bold mb-4">Página No Encontrada</h2>
      <p className="text-gray-600 mb-6">No pudimos encontrar el recurso solicitado.</p>
      <Link href="/">
        <Button>Volver al Inicio</Button>
      </Link>
    </div>
  )
}

