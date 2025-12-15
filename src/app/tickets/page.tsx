import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { AdminTicketAssignerWrapper } from "@/components/admin/ticket-assigner-wrapper";

export default async function TicketListPage() {
    const session = await auth.api.getSession({
        headers: await headers(),
    });

    if (!session) {
        redirect("/auth/sign-in");
    }

    const tickets = await prisma.ticket.findMany({
        orderBy: { createdAt: 'desc' },
        include: { assignedTo: true, externalContact: true }
    });

    let technicians: any[] = [];
    if (session.user.role === "admin") {
        technicians = await prisma.user.findMany({
             where: { role: 'tech' }
        });
    }

    return (
        <div className="container mx-auto py-10 px-4">
            <div className="flex justify-between mb-6">
                <h1 className="text-2xl font-bold">Tablero de Tickets</h1>
                <div className="space-x-2">
                    <span className="text-sm text-gray-500 mr-2">Conectado como {session.user.name} ({session.user.role})</span>
                    <Link href="/">
                        <Button variant="outline">Crear Nuevo Ticket</Button>
                    </Link>
                </div>
            </div>
            
            <div className="rounded-md border bg-white">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>ID</TableHead>
                            <TableHead>Asunto</TableHead>
                            <TableHead>Estado</TableHead>
                            <TableHead>Prioridad</TableHead>
                            <TableHead>Solicitante</TableHead>
                            <TableHead>Asignado a</TableHead>
                            <TableHead>Creado</TableHead>
                            <TableHead>Acción</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {tickets.map((ticket) => (
                            <TableRow key={ticket.id}>
                                <TableCell>#{ticket.id}</TableCell>
                                <TableCell className="font-medium max-w-[200px] truncate" title={ticket.subject}>
                                    {ticket.subject}
                                </TableCell>
                                <TableCell>
                                    <span className={`px-2 py-1 rounded text-xs font-semibold
                                        ${ticket.status === 'NEW' ? 'bg-blue-100 text-blue-800' : ''}
                                        ${ticket.status === 'ASSIGNED' ? 'bg-yellow-100 text-yellow-800' : ''}
                                        ${ticket.status === 'IN_PROCESS' ? 'bg-purple-100 text-purple-800' : ''}
                                        ${ticket.status === 'RESOLVED' ? 'bg-green-100 text-green-800' : ''}
                                        ${ticket.status === 'CLOSED' ? 'bg-gray-100 text-gray-800' : ''}
                                    `}>
                                        {ticket.status === 'NEW' && "Nuevo"}
                                        {ticket.status === 'ASSIGNED' && "Asignado"}
                                        {ticket.status === 'IN_PROCESS' && "En Proceso"}
                                        {ticket.status === 'RESOLVED' && "Resuelto"}
                                        {ticket.status === 'CLOSED' && "Cerrado"}
                                    </span>
                                </TableCell>
                                <TableCell>{ticket.priority}</TableCell>
                                <TableCell>
                                    {ticket.externalContact 
                                        ? `${ticket.externalContact.name || ticket.externalContact.email} (Ext)` 
                                        : "Usuario Interno"}
                                </TableCell>
                                <TableCell>
                                    {session.user.role === "admin" ? (
                                        <AdminTicketAssignerWrapper 
                                            ticketId={ticket.id} 
                                            assignedToId={ticket.assignedToId || undefined} 
                                            users={technicians} 
                                        />
                                    ) : (
                                        ticket.assignedTo?.name || "Sin Asignar"
                                    )}
                                </TableCell>
                                <TableCell>{ticket.createdAt.toLocaleDateString()}</TableCell>
                                <TableCell>
                                    <Link href={`/tickets/${ticket.id}`}>
                                        <Button variant="ghost" size="sm">Ver</Button>
                                    </Link>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
