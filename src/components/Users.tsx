import { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, query, orderBy, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import { User } from '../types';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from './ui/table';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter,
  DialogDescription
} from './ui/dialog';
import { toast } from 'sonner';
import { Search, Wallet, Shield, User as UserIcon } from 'lucide-react';

export default function UsersList() {
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [newBalance, setNewBalance] = useState<string>('');
  const [isBalanceDialogOpen, setIsBalanceDialogOpen] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'users'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const usersData = snapshot.docs.map(doc => ({ ...doc.data() } as User));
      setUsers(usersData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (searchTerm) {
      setFilteredUsers(users.filter(u => 
        u.email.toLowerCase().includes(searchTerm.toLowerCase()) || 
        (u.displayName && u.displayName.toLowerCase().includes(searchTerm.toLowerCase()))
      ));
    } else {
      setFilteredUsers(users);
    }
  }, [searchTerm, users]);

  const handleUpdateBalance = async () => {
    if (!selectedUser) return;
    const balance = parseFloat(newBalance);
    if (isNaN(balance)) {
      toast.error('Por favor, insira um valor válido.');
      return;
    }

    try {
      await updateDoc(doc(db, 'users', selectedUser.uid), { balance });
      toast.success(`Saldo de ${selectedUser.email} atualizado para ${(balance || 0).toFixed(2)} Kz`);
      setIsBalanceDialogOpen(false);
      setSelectedUser(null);
      setNewBalance('');
    } catch (error: any) {
      console.error(error);
      toast.error('Erro ao atualizar saldo: ' + error.message);
    }
  };

  const handleToggleRole = async (user: User) => {
    const newRole = user.role === 'admin' ? 'user' : 'admin';
    try {
      await updateDoc(doc(db, 'users', user.uid), { role: newRole });
      toast.success(`Cargo de ${user.email} alterado para ${newRole}`);
    } catch (error: any) {
      console.error(error);
      toast.error('Erro ao alterar cargo: ' + error.message);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-white">Gestão de Usuários</h2>
        <p className="text-zinc-500">Gerencie saldos e permissões dos usuários da plataforma.</p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
        <Input 
          placeholder="Buscar por email ou nome..." 
          className="pl-10 bg-zinc-900 border-zinc-800 text-white"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 overflow-hidden">
        <Table>
          <TableHeader className="bg-zinc-900">
            <TableRow className="border-zinc-800 hover:bg-transparent">
              <TableHead className="text-zinc-400">Usuário</TableHead>
              <TableHead className="text-zinc-400">Cargo</TableHead>
              <TableHead className="text-zinc-400">Saldo</TableHead>
              <TableHead className="text-zinc-400 text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-10">
                  <div className="h-6 w-6 animate-spin rounded-full border-2 border-zinc-800 border-t-white mx-auto"></div>
                </TableCell>
              </TableRow>
            ) : filteredUsers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-10 text-zinc-500">
                  Nenhum usuário encontrado.
                </TableCell>
              </TableRow>
            ) : (
              filteredUsers.map((user) => (
                <TableRow key={user.uid} className="border-zinc-800 hover:bg-white/5">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-zinc-800 flex items-center justify-center text-xs font-bold text-white">
                        {user.email[0].toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-white">{user.displayName || 'Sem nome'}</p>
                        <p className="text-xs text-zinc-500">{user.email}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    {user.role === 'admin' ? (
                      <Badge className="bg-purple-500/10 text-purple-400 border-purple-500/20">Admin</Badge>
                    ) : (
                      <Badge variant="outline" className="text-zinc-400 border-zinc-800">Usuário</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-white font-bold">
                    {(user.balance || 0).toFixed(2)} Kz
                  </TableCell>
                  <TableCell className="text-right space-x-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="bg-zinc-800 border-zinc-700 text-white hover:bg-zinc-700"
                      onClick={() => {
                        setSelectedUser(user);
                        setNewBalance((user.balance || 0).toString());
                        setIsBalanceDialogOpen(true);
                      }}
                    >
                      <Wallet className="h-4 w-4 mr-2" />
                      Saldo
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="text-zinc-400 hover:text-white"
                      onClick={() => handleToggleRole(user)}
                    >
                      <Shield className="h-4 w-4 mr-2" />
                      Cargo
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isBalanceDialogOpen} onOpenChange={setIsBalanceDialogOpen}>
        <DialogContent className="bg-zinc-900 border-zinc-800 text-white">
          <DialogHeader>
            <DialogTitle>Ajustar Saldo</DialogTitle>
            <DialogDescription className="text-zinc-400">
              Alterando o saldo de {selectedUser?.email}
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <label className="text-sm font-medium text-zinc-400 mb-2 block">Novo Saldo (Kz)</label>
            <Input 
              type="number" 
              step="0.01"
              value={newBalance}
              onChange={(e) => setNewBalance(e.target.value)}
              className="bg-zinc-800 border-zinc-700 text-white"
            />
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setIsBalanceDialogOpen(false)}>Cancelar</Button>
            <Button onClick={handleUpdateBalance} className="bg-white text-black hover:bg-zinc-200">Salvar Alterações</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
