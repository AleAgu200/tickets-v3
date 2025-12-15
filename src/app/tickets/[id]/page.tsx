import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { TicketStatusSelector, TicketAssigner } from "@/components/ticket-actions";
import { TicketChat } from "@/components/ticket-chat";
import { ScrollArea } from "@/components/ui/scroll-area";

export default async function TicketDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const ticketId = parseInt(id);
    if (isNaN(ticketId)) notFound();

    const session = await auth.api.getSession({
        headers: await headers(),
    });

    if (!session) redirect("/auth/sign-in");

    const ticket = await prisma.ticket.findUnique({
        where: { id: ticketId },
        include: {
            assignedTo: true,
            externalContact: true,
            statusHistory: {
                orderBy: { changedAt: 'desc' },
            },
            assignments: {
                orderBy: { assignedAt: 'desc' },
                include: { assigner: true }
            },
            comments: {
                orderBy: { createdAt: 'asc' },
                include: { 
                    user: true,
                    attachments: true
                }
            }
        }
    });

    if (!ticket) notFound();

    let technicians: any[] = [];
    if (session.user.role === "admin") {
        technicians = await prisma.user.findMany({
             where: { role: 'tech' }
        });
    }

    return (
        <div className="container mx-auto py-10 px-4 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 space-y-6">
                <Card>
                    <CardHeader>
                        <div className="flex justify-between items-start">
                            <div>
                                <CardTitle className="text-2xl">#{ticket.id} - {ticket.subject}</CardTitle>
                                <CardDescription className="mt-2">
                                    Creado el {ticket.createdAt.toLocaleString()} vía {ticket.channel}
                                </CardDescription>
                            </div>
                            <TicketStatusSelector ticketId={ticket.id} currentStatus={ticket.status} />
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="prose dark:prose-invert">
                            <h3 className="font-semibold mb-2">Descripción</h3>
                            <p className="whitespace-pre-wrap text-gray-700 bg-gray-50 p-4 rounded-md">{ticket.description}</p>
                        </div>
                    </CardContent>
                </Card>

                <TicketChat 
                    ticketId={ticket.id} 
                    comments={ticket.comments} 
                    currentUserEmail={session.user.email}
                />
            </div>

            <div className="space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Detalles</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <span className="font-semibold block">Prioridad:</span>
                            {ticket.priority}
                        </div>
                        <div>
                            <span className="font-semibold block">Solicitante:</span>
                            {ticket.externalContact ? (
                                <div>
                                    <p>{ticket.externalContact.name || "Invitado"}</p>
                                    <p className="text-sm text-gray-500">{ticket.externalContact.email}</p>
                                    <p className="text-sm text-gray-500">{ticket.externalContact.phone}</p>
                                </div>
                            ) : (
                                "Usuario Interno"
                            )}
                        </div>
                        <div>
                            <span className="font-semibold block mb-2">Asignado A:</span>
                            {session.user.role === "admin" ? (
                                <TicketAssigner 
                                    ticketId={ticket.id} 
                                    currentAssigneeId={ticket.assignedToId || undefined} 
                                    users={technicians} 
                                />
                            ) : (
                                <span>{ticket.assignedTo?.name || "Sin Asignar"}</span>
                            )}
                        </div>
                        {ticket.resolutionTime && (
                             <div>
                                <span className="font-semibold block">Tiempo de Resolución:</span>
                                {ticket.resolutionTime} minutos
                            </div>
                        )}
                    </CardContent>
                </Card>

                <Card>
                     <CardHeader>
                        <CardTitle>Historial</CardTitle>
                    </CardHeader>
                    <CardContent>
                         <ScrollArea className="h-[200px]">
                            <ul className="space-y-4">
                                {ticket.statusHistory.map((history) => (
                                    <li key={history.id} className="text-sm">
                                        <span className="font-semibold">
                                            {history.status === 'NEW' && "Nuevo"}
                                            {history.status === 'ASSIGNED' && "Asignado"}
                                            {history.status === 'IN_PROCESS' && "En Proceso"}
                                            {history.status === 'RESOLVED' && "Resuelto"}
                                            {history.status === 'CLOSED' && "Cerrado"}
                                        </span>
                                        <span className="text-gray-500"> - {history.changedAt.toLocaleString()}</span>
                                        {history.changedBy && <span className="text-gray-400"> por {history.changedBy}</span>}
                                    </li>
                                ))}
                            </ul>
                        </ScrollArea>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
