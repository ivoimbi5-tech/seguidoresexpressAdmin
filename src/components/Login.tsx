import { useState } from 'react';
import { auth } from '../firebase';
import { signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { LogIn, ShieldAlert } from 'lucide-react';
import { toast } from 'sonner';

interface LoginProps {
  isNotAdmin?: boolean;
}

export default function Login({ isNotAdmin }: LoginProps) {
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      toast.success('Login realizado com sucesso!');
    } catch (error: any) {
      console.error(error);
      toast.error('Erro ao fazer login: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-950 p-4">
      <Card className="w-full max-w-md border-zinc-800 bg-zinc-900 text-white">
        <CardHeader className="space-y-1 text-center">
          <div className="flex justify-center mb-4">
            <div className="rounded-full bg-white/10 p-3">
              <LogIn className="h-8 w-8 text-white" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight">Seguidores Express</CardTitle>
          <CardDescription className="text-zinc-400">
            Painel Administrativo
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          {isNotAdmin ? (
            <div className="rounded-lg bg-red-500/10 p-4 text-center border border-red-500/20">
              <ShieldAlert className="h-8 w-8 text-red-500 mx-auto mb-2" />
              <p className="text-sm text-red-200 font-medium">Acesso Restrito</p>
              <p className="text-xs text-red-300/70 mt-1 mb-4">
                Sua conta não possui privilégios de administrador.
              </p>
              <Button 
                variant="outline" 
                className="w-full border-red-500/50 text-red-200 hover:bg-red-500/20"
                onClick={handleLogout}
              >
                Sair e tentar outra conta
              </Button>
            </div>
          ) : (
            <Button 
              className="w-full bg-white text-black hover:bg-zinc-200" 
              onClick={handleLogin}
              disabled={loading}
            >
              {loading ? (
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-zinc-400 border-t-black"></div>
              ) : (
                <>
                  <LogIn className="mr-2 h-4 w-4" />
                  Entrar com Google
                </>
              )}
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
