import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { LAST_TEAM_CONFIG } from '@/lib/constants';
import { getItem } from '@/lib/storage';

export default function RootPage() {
  const navigate = useNavigate();
  
  useEffect(() => {
    const lastTeam = getItem(LAST_TEAM_CONFIG);

    if (lastTeam) {
      navigate(`/teams/${lastTeam}/websites`);
    } else {
      navigate(`/websites`);
    }
  }, [navigate]);

  return null;
}
