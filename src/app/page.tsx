import Link from "next/link";
import { Button } from "@/components/ui/button";
import { TicketForm } from "@/components/ticket-form";

export default function Home() {
  return (
    <main className="container mx-auto py-10 px-4">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Sistema de Tickets de Soporte</h1>
        <div className="space-x-4">
            <Link href="/auth/sign-in">
                <Button variant="outline">Acceso Personal</Button>
            </Link>
            <Link href="/auth/sign-up">
                <Button variant="outline">Registro Personal</Button>
            </Link>
            <Link href="/tickets">
                <Button variant="ghost">Ver Tickets (Personal)</Button>
            </Link>
        </div>
      </div>
      
      <section className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
            <h2 className="text-xl font-semibold">¿Necesitas Ayuda?</h2>
            <p className="text-gray-600">Envía un ticket y nuestro equipo te responderá.</p>
        </div>
        <TicketForm />
      </section>
    </main>
  );
}
