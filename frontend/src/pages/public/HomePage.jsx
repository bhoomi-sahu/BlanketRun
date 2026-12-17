import { useEffect, useState } from 'react';
import HeroSection from '../../components/landing/HeroSection';
import ImpactSection from '../../components/landing/ImpactSection';
import HowItWorksSection from '../../components/landing/HowItWorksSection';
import DonationCategoriesSection from '../../components/landing/DonationCategoriesSection';
import NGOSection from '../../components/landing/NGOSection';
import CallToActionSection from '../../components/landing/CallToActionSection';
import api from '../../services/api';

export default function HomePage() {
  const [liveStats, setLiveStats] = useState(null);
  const [ngos, setNgos] = useState(null);

  useEffect(() => {
    let active = true;
    const loadPublicData = async () => {
      try {
        const [statsRes, ngosRes] = await Promise.allSettled([
          api.get('/public/overview'),
          api.get('/ngos'),
        ]);
        if (!active) return;
        if (statsRes.status === 'fulfilled' && statsRes.value.data?.stats) {
          setLiveStats(statsRes.value.data.stats);
        }
        if (ngosRes.status === 'fulfilled' && Array.isArray(ngosRes.value.data?.ngos)) {
          setNgos(ngosRes.value.data.ngos);
        }
      } catch {
        // Public page gracefully falls back to clearly labeled sample/demo data
      }
    };
    loadPublicData();
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <HeroSection />
      <ImpactSection liveStats={liveStats} />
      <HowItWorksSection />
      <DonationCategoriesSection />
      <NGOSection ngos={ngos} />
      <CallToActionSection />
    </>
  );
}
