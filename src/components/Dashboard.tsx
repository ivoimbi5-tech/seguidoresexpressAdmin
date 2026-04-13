import { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, query, orderBy, limit, onSnapshot, getDocs } from 'firebase/firestore';
import { Order, User } from '../types';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { ShoppingCart, Users, Wallet, TrendingUp } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Badge } from './ui/badge';

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalUsers: 0,
    totalBalance: 0,
    pendingOrders: 0
  });
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Stats
    const usersUnsubscribe = onSnapshot(collection(db, 'users'), (snapshot) => {
      const users = snapshot.docs.map(doc => doc.data() as User);
      const totalBalance = users.reduce((acc, user) => acc + (user.balance || 0), 0);
      setStats(prev => ({ ...prev, totalUsers: users.length, totalBalance }));
    });

    const ordersUnsubscribe = onSnapshot(collection(db, 'orders'), (snapshot) => {
      const orders = snapshot.docs.map(doc => doc.data() as Order);
      const pending = orders.filter(o => o.status === 'pending').length;
      setStats(prev => ({ ...prev, totalOrders: orders.length, pendingOrders: pending }));
    });

    // Recent Orders
    const recentQuery = query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(5));
    const recentUnsubscribe = onSnapshot(recentQuery, (snapshot) => {
      setRecentOrders(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order)));
      setLoading(false);
    });

    return () => {
      usersUnsubscribe();
      ordersUnsubscribe();
      recentUnsubscribe();
    };
  }, []);

  const statCards = [
    { title: 'Total de Pedidos', value: stats.totalOrders, icon: ShoppingCart, color: 'text-blue-500' },
    { title: 'Usuários Ativos', value: stats.totalUsers, icon: Users, color: 'text-green-500' },
    { title: 'Saldo em Custódia', value: `${(stats.totalBalance || 0).toFixed(2)} Kz`, icon: Wallet, color: 'text-yellow-500' },
    { title: 'Pedidos Pendentes', value: stats.pendingOrders, icon: TrendingUp, color: 'text-red-500' },
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending': return <Badge variant="outline" className="border-yellow-500/50 text-yellow-500 bg-yellow-500/10">Pendente</Badge>;
      case 'processing': return <Badge variant="outline" className="border-blue-500/50 text-blue-500 bg-blue-500/10">Processando</Badge>;
      case 'completed': return <Badge variant="outline" className="border-green-500/50 text-green-500 bg-green-500/10">Concluído</Badge>;
      case 'cancelled': return <Badge variant="outline" className="border-red-500/50 text-red-500 bg-red-500/10">Cancelado</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-white">Visão Geral</h2>
        <p className="text-zinc-500">Bem-vindo ao centro de controle do Seguidores Express.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat, i) => (
          <Card key={i} className="border-zinc-800 bg-zinc-900/50 text-white">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-zinc-400">{stat.title}</CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-1 lg:grid-cols-7">
        <Card className="lg:col-span-4 border-zinc-800 bg-zinc-900/50 text-white">
          <CardHeader>
            <CardTitle>Pedidos Recentes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentOrders.length === 0 ? (
                <p className="text-sm text-zinc-500 text-center py-10">Nenhum pedido encontrado.</p>
              ) : (
                recentOrders.map((order) => (
                  <div key={order.id} className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5">
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-white">{order.service}</p>
                      <p className="text-xs text-zinc-500">
                        {order.createdAt?.toDate ? format(order.createdAt.toDate(), "dd 'de' MMMM, HH:mm", { locale: ptBR }) : 'Recentemente'}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-sm font-bold text-white">{(order.price || 0).toFixed(2)} Kz</p>
                        <p className="text-xs text-zinc-500">{order.quantity} un.</p>
                      </div>
                      {getStatusBadge(order.status)}
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-3 border-zinc-800 bg-zinc-900/50 text-white">
          <CardHeader>
            <CardTitle>Ações Rápidas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20">
              <h4 className="text-sm font-bold text-blue-400 mb-1">Dica do Admin</h4>
              <p className="text-xs text-blue-300/70">
                Lembre-se de verificar os pedidos pendentes regularmente para garantir a satisfação dos clientes.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-zinc-800/50 border border-zinc-700/50">
              <h4 className="text-sm font-bold text-zinc-300 mb-1">Status do Sistema</h4>
              <div className="flex items-center gap-2 mt-2">
                <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse"></div>
                <p className="text-xs text-zinc-400">Todos os serviços operacionais</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
