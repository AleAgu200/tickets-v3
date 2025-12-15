"use client";
import { authClient } from "@/lib/auth-client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function SignUp() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const router = useRouter();

    const handleSignUp = async () => {
        setError("");
        
        if (password !== confirmPassword) {
            setError("Las contraseñas no coinciden");
            return;
        }

        if (password.length < 8) {
            setError("La contraseña debe tener al menos 8 caracteres");
            return;
        }

        setLoading(true);
        try {
            await authClient.signUp.email({
                email,
                password,
                name,
            }, {
                onSuccess: () => {
                    router.push("/tickets");
                },
                onError: (ctx) => {
                    setError(ctx.error.message || "Error al crear la cuenta");
                }
            });
        } catch (e: any) {
            setError(e.message || "Ocurrió un error inesperado");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100 p-4">
            <Card className="w-full max-w-md">
                <CardHeader>
                    <CardTitle className="text-center">Crear Cuenta de Personal</CardTitle>
                    <CardDescription className="text-center">
                        Registra una nueva cuenta de personal. Se asignará el rol predeterminado.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {error && (
                        <div className="p-3 text-sm text-red-600 bg-red-50 rounded-md border border-red-200">
                            {error}
                        </div>
                    )}
                    
                    <div className="space-y-2">
                        <Label>Nombre Completo</Label>
                        <Input 
                            type="text" 
                            value={name} 
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Juan Pérez"
                        />
                    </div>
                    
                    <div className="space-y-2">
                        <Label>Correo Electrónico</Label>
                        <Input 
                            type="email" 
                            value={email} 
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="tu@ejemplo.com"
                        />
                    </div>
                    
                    <div className="space-y-2">
                        <Label>Contraseña</Label>
                        <Input 
                            type="password" 
                            value={password} 
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Al menos 8 caracteres"
                        />
                    </div>
                    
                    <div className="space-y-2">
                        <Label>Confirmar Contraseña</Label>
                        <Input 
                            type="password" 
                            value={confirmPassword} 
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="Vuelve a escribir la contraseña"
                        />
                    </div>
                    
                    <Button onClick={handleSignUp} className="w-full" disabled={loading}>
                        {loading ? "Creando Cuenta..." : "Registrarse"}
                    </Button>
                    
                    <div className="text-center text-sm text-gray-600">
                        ¿Ya tienes una cuenta?{" "}
                        <Link href="/auth/sign-in" className="text-blue-600 hover:underline">
                            Iniciar Sesión
                        </Link>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

