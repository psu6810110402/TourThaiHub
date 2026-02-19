'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { useAuthStore } from '@/stores/authStore';

export default function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const router = useRouter();
  const sethUser = useAuthStore((state) => state.setUser);
  const setToken = useAuthStore((state) => state.setToken);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const response = await api.post('/auth/login', { email, password });
      const { user, token } = response.data;
      sethUser(user);
      setToken(token);
      router.push('/dashboard');
      router.refresh();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed ');
      alert(err.response?.data?.message || 'Login failed กรุณาลองใหม่อีกครั้ง');
    } finally {
      setIsLoading(false);
    }
    };

    return (
      <form onSubmit={handleSubmit} className="space-y-4">
        <button type="submit" disabled={isLoading}>
          {isLoading ? 'Logging in...' : 'Login' }
        </button>
      </form>
    );  

}

/*โค้ดเก่า
export function LoginForm() {
  return (
    <div className="grid gap-6">
      <form>*/
        /* Form fields would go here */
        /*<button type="submit">Login</button>
      </form>
    </div>
  );
}
*/

