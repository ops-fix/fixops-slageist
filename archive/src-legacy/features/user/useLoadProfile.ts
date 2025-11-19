/**
 * 用户资料加载Hook
 * 提供用户资料加载状态管理
 */
import { useEffect, useState } from 'react'; // TODO: Check if this import is used
import { useAppSelector } from '@/store/hooks'; // TODO: Check if this import is used
import { loadCurrentUser } from '@/domain/usecases/loadCurrentUser';  // TODO: Check if this import is used
// TODO: Check if this import is used
/**
 * 用户资料Hook返回类型
 */
interface UseLoadProfileReturn {
  profile: { name: string; email: string; role: string } | null;
  loading: boolean;
  error?: string;
}

/**
 * 用户资料加载Hook
 * @returns 用户资料状态
 */
export function useLoadProfile(): UseLoadProfileReturn {
  const state = useAppSelector(s => s);
  const [profile, setProfile] = useState<{ name: string; email: string; role: string } | null>(
    null
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();

  useEffect(() => {
    let mounted = true;

    (async () => {
      if (!state.auth.token) {
        setProfile(null);
        return;
      }

      setLoading(true);
      setError(undefined);

      try {
        const userProfile = await loadCurrentUser(state);
        if (mounted) {
          setProfile(userProfile);
        }
      } catch (err: any) {
        if (mounted) {
          setError(err?.message || '加载用户资料失败');
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    })();

    return () => {
      mounted = false;
    };
  }, [state.auth.token]);

  return { profile, loading, error };
}
