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

export default async function AssignedTicketsPage() {
    const session = await auth.api.getSession({
        headers: await headers(),
    });

    if (!session || (session.user.role !== "tech" && session.user.role !== "admin")) {
        redirect("/");
    }

    const tickets = await prisma.ticket.findMany({
        where: {
            assignedToId: session.user.id
        },
        orderBy: { updatedAt: 'desc' },
        include: { externalContact: true }
    });

    return (
        <div className="container mx-auto py-10 px-4">
            <h1 className="text-2xl font-bold mb-6">Mis Tickets Asignados</h1>
             <div className="rounded-md border bg-white">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>ID</TableHead>
                            <TableHead>Asunto</TableHead>
                            <TableHead>Estado</TableHead>
                            <TableHead>Prioridad</TableHead>
                            <TableHead>Solicitante</TableHead>
                            <TableHead>Asignado El</TableHead>
                            <TableHead>Acción</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {tickets.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={7} className="text-center h-24">
                                    No tienes tickets asignados aún.
                                </TableCell>
                            </TableRow>
                        ) : (
                            tickets.map((ticket) => (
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
                                            ? `${ticket.externalContact.name || ticket.externalContact.email}` 
                                            : "Usuario Interno"}
                                    </TableCell>
                                    <TableCell>{ticket.updatedAt.toLocaleDateString()}</TableCell>
                                    <TableCell>
                                        <Link href={`/tickets/${ticket.id}`}>
                                            <Button variant="ghost" size="sm">Gestionar</Button>
                                        </Link>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}

