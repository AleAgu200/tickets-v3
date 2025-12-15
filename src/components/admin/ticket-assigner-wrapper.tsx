"use client";

import { TicketAssigner } from "@/components/ticket-actions";

export function AdminTicketAssignerWrapper({ 
    ticketId, 
    assignedToId, 
    users 
}: { 
    ticketId: number, 
    assignedToId?: string, 
    users: any[] 
}) {
    return (
        <div onClick={(e) => e.stopPropagation()}>
            <TicketAssigner 
                ticketId={ticketId} 
                currentAssigneeId={assignedToId} 
                users={users} 
            />
        </div>
    );
}

