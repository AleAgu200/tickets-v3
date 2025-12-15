"use client";
import { authClient } from "@/lib/auth-client";
import { useState, Suspense } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { useRouter, useSearchParams } from "next/navigation";

function ResetPasswordForm() {
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
    const router = useRouter();
    // const searchParams = useSearchParams();
    // const token = searchParams.get("token"); // Better-auth handles token automatically often, but explicitly:
    // Actually authClient.resetPassword usually works if the token is in the URL.
    
    const handleReset = async () => {
        if (password !== confirmPassword) {
             setMessage({ type: 'error', text: "Las contraseñas no coinciden" });
             return;
        }

        setLoading(true);
        setMessage(null);
        
        try {
            await authClient.resetPassword({
                newPassword: password,
            }, {
                onSuccess: () => {
                    setMessage({ type: 'success', text: "¡Restablecimiento de contraseña exitoso! Redirigiendo..." });
                    setTimeout(() => router.push("/auth/sign-in"), 2000);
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
        <Card className="w-full max-w-md">
            <CardHeader>
                <CardTitle className="text-center">Establecer Nueva Contraseña</CardTitle>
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
                    <Label>Nueva Contraseña</Label>
                    <Input 
                        type="password" 
                        value={password} 
                        onChange={(e) => setPassword(e.target.value)}
                    />
                </div>
                
                <div className="space-y-2">
                    <Label>Confirmar Contraseña</Label>
                    <Input 
                        type="password" 
                        value={confirmPassword} 
                        onChange={(e) => setConfirmPassword(e.target.value)}
                    />
                </div>
                
                <Button onClick={handleReset} className="w-full" disabled={loading}>
                    {loading ? "Restableciendo..." : "Restablecer Contraseña"}
                </Button>
            </CardContent>
        </Card>
    );
}

export default function ResetPassword() {
    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100 p-4">
            <Suspense fallback={<div>Cargando...</div>}>
                <ResetPasswordForm />
            </Suspense>
        </div>
    );
}

