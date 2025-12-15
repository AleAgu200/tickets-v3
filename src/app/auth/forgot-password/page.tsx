"use client";
import { authClient } from "@/lib/auth-client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import Link from "next/link";

export default function ForgotPassword() {
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

    const handleReset = async () => {
        setLoading(true);
        setMessage(null);
        try {
            await authClient.forgetPassword({
                email,
                redirectTo: "/auth/reset-password", // You'll need to create this page next
            }, {
                onSuccess: () => {
                    setMessage({ type: 'success', text: "¡Enlace de restablecimiento enviado! Revisa tu correo." });
                },
                onError: (ctx) => {
                    setMessage({ type: 'error', text: ctx.error.message });
                }
            });
        } catch (e: any) {
             setMessage({ type: 'error', text: e.message || "Ocurrió un error" });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100 p-4">
            <Card className="w-full max-w-md">
                <CardHeader>
                    <CardTitle className="text-center">Restablecer Contraseña</CardTitle>
                    <CardDescription className="text-center">
                        Ingresa tu correo electrónico para recibir un enlace de restablecimiento de contraseña.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {message && (
                        <div className={`p-3 text-sm rounded-md border ${
                            message.type === 'success' 
                                ? 'text-green-600 bg-green-50 border-green-200' 
                                : 'text-red-600 bg-red-50 border-red-200'
                        }`}>
                            {message.text}
                        </div>
                    )}
                    
                    <div className="space-y-2">
                        <Label>Correo Electrónico</Label>
                        <Input 
                            type="email" 
                            value={email} 
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="tu@ejemplo.com"
                        />
                    </div>
                    
                    <Button onClick={handleReset} className="w-full" disabled={loading}>
                        {loading ? "Enviando Enlace..." : "Enviar Enlace de Restablecimiento"}
                    </Button>
                    
                     <div className="text-center text-sm text-gray-600">
                        <Link href="/auth/sign-in" className="text-blue-600 hover:underline">
                            Volver a Iniciar Sesión
                        </Link>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

