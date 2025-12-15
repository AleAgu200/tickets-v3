import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { EditTicketForm } from "@/components/edit-ticket-form";
import { TicketChat } from "@/components/ticket-chat";

export default async function EditTicketPage({ 
    params, 
    searchParams 
}: { 
    params: Promise<{ ticketId: string }>, 
    searchParams: Promise<{ code?: string }> 
}) {
    const { ticketId } = await params;
    const { code } = await searchParams;
    const id = parseInt(ticketId);
    
    if (isNaN(id)) notFound();

    const session = await auth.api.getSession({
        headers: await headers(),
    });

    const ticket = await prisma.ticket.findUnique({
        where: { id },
        include: {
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

    // Authorization Check
    let authorized = false;
    let currentUserEmail: string | undefined = undefined;
    
    if (session) {
        if (session.user.role === "admin") authorized = true;
        currentUserEmail = session.user.email;
    } else if (code) {
        if (ticket.editCode === code) authorized = true;
    }

    if (!authorized) {
        return (
            <div className="container mx-auto py-10 text-center">
                <h1 className="text-2xl font-bold text-red-600">No Autorizado</h1>
                <p>No tienes permiso para editar este ticket.</p>
            </div>
        );
    }

    return (
        <div className="container mx-auto py-10 px-4 max-w-2xl space-y-8">
            <div>
                <h1 className="text-2xl font-bold mb-2">Editar Ticket #{ticket.id}</h1>
                <p className="text-sm text-gray-500 mb-6">Haz cambios o responde al soporte.</p>
                <EditTicketForm ticket={ticket} editCode={code} />
            </div>

            <div className="border-t pt-8">
                <h2 className="text-xl font-bold mb-4">Mensajes</h2>
                 <TicketChat 
                    ticketId={ticket.id} 
                    comments={ticket.comments} 
                    currentUserEmail={currentUserEmail}
                    editCode={code}
                />
            </div>
        </div>
    );
}
