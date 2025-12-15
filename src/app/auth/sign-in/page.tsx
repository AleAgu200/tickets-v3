"use client";
import { authClient } from "@/lib/auth-client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function SignIn() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleSignIn = async () => {
        setLoading(true);
        try {
            await authClient.signIn.email({
                email,
                password,
            }, {
                onSuccess: () => {
                    router.push("/tickets");
                },
                onError: (ctx) => {
                    alert(ctx.error.message);
                }
            });
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100 p-4">
            <Card className="w-full max-w-md">
                <CardHeader>
                    <CardTitle className="text-center">Iniciar Sesión</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label>Correo Electrónico</Label>
                        <Input 
                            type="email" 
                            value={email} 
                            onChange={(e) => setEmail(e.target.value)} 
                        />
                    </div>
                    <div className="space-y-2">
                        <Label>Contraseña</Label>
                        <Input 
                            type="password" 
                            value={password} 
                            onChange={(e) => setPassword(e.target.value)} 
                        />
                    </div>
                    <Button onClick={handleSignIn} className="w-full" disabled={loading}>
                        {loading ? "Iniciando Sesión..." : "Iniciar Sesión"}
                    </Button>
                    
                    <div className="text-center text-sm text-gray-600 space-y-2">
                        <div>
                            ¿No tienes cuenta?{" "}
                            <Link href="/auth/sign-up" className="text-blue-600 hover:underline">
                                Regístrate
                            </Link>
                        </div>
                        <div>
                             <Link href="/auth/forgot-password" className="text-blue-600 hover:underline text-xs">
                                ¿Olvidaste tu contraseña?
                            </Link>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

