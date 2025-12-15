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
import { Badge } from "@/components/ui/badge";

export default async function ContactsPage() {
    const session = await auth.api.getSession({
        headers: await headers(),
    });

    if (!session || session.user.role !== "admin") {
        redirect("/");
    }

    const contacts = await prisma.externalContact.findMany({
        include: {
            _count: {
                select: { tickets: true }
            }
        },
        orderBy: { tickets: { _count: 'desc' } }
    });

    return (
        <div className="container mx-auto py-10 px-4">
            <h1 className="text-2xl font-bold mb-6">Gestión de Contactos Externos</h1>
            <div className="rounded-md border bg-white">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Nombre</TableHead>
                            <TableHead>Correo</TableHead>
                            <TableHead>Teléfono</TableHead>
                            <TableHead>Tickets Totales</TableHead>
                            <TableHead>Estado de Prioridad</TableHead>
                            <TableHead>Visto Primera Vez</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {contacts.map((contact) => (
                            <TableRow key={contact.id}>
                                <TableCell>{contact.name || "N/A"}</TableCell>
                                <TableCell>{contact.email}</TableCell>
                                <TableCell>{contact.phone || "N/A"}</TableCell>
                                <TableCell className="font-semibold">{contact._count.tickets}</TableCell>
                                <TableCell>
                                    {contact.isPriority ? (
                                        <Badge>Prioritario</Badge>
                                    ) : (
                                        <Badge variant="outline">Normal</Badge>
                                    )}
                                </TableCell>
                                <TableCell>{contact.createdAt.toLocaleDateString()}</TableCell>
                            </TableRow>
                        ))}
                         {contacts.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center h-24">
                                    No se encontraron contactos externos.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}

