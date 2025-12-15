"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { updateTicketStatus, assignTicket } from "@/app/actions/tickets";
import { useRouter } from "next/navigation";

export function TicketStatusSelector({ ticketId, currentStatus }: { ticketId: number, currentStatus: string }) {
    const [loading, setLoading] = useState(false);
    const router = useRouter();
    
    const handleStatusChange = async (value: string) => {
        setLoading(true);
        try {
             // @ts-ignore
            await updateTicketStatus({ ticketId, status: value });
            router.refresh();
        } catch (e) {
            console.error(e);
            alert("Error al actualizar estado");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Select defaultValue={currentStatus} onValueChange={handleStatusChange} disabled={loading}>
            <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Estado" />
            </SelectTrigger>
            <SelectContent>
                <SelectItem value="NEW">Nuevo</SelectItem>
                <SelectItem value="ASSIGNED">Asignado</SelectItem>
                <SelectItem value="IN_PROCESS">En Proceso</SelectItem>
                <SelectItem value="RESOLVED">Resuelto</SelectItem>
                <SelectItem value="CLOSED">Cerrado</SelectItem>
            </SelectContent>
        </Select>
    );
}

export function TicketAssigner({ ticketId, currentAssigneeId, users }: { ticketId: number, currentAssigneeId?: string, users: any[] }) {
    const [loading, setLoading] = useState(false);
    const router = useRouter();
    const [assignedId, setAssignedId] = useState(currentAssigneeId);

    const handleAssign = async (userId: string) => {
        setLoading(true);
        try {
            await assignTicket({ ticketId, assigneeId: userId });
            setAssignedId(userId);
            router.refresh();
        } catch (e) {
            console.error(e);
            alert("Error al asignar ticket");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Select value={assignedId || ""} onValueChange={handleAssign} disabled={loading}>
             <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Asignar a..." />
            </SelectTrigger>
            <SelectContent>
                {users.map(user => (
                    <SelectItem key={user.id} value={user.id}>
                        {user.name} ({user.email})
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}

