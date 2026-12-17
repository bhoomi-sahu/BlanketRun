import { useEffect, useState } from 'react';
import { Search, MapPin, Phone, ShieldCheck, Clock } from 'lucide-react';
import Container from '../../components/ui/Container';
import SectionHeading from '../../components/ui/SectionHeading';
import Card from '../../components/ui/Card';
import StatusBadge from '../../components/ui/StatusBadge';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import Button from '../../components/ui/Button';
import api from '../../services/api';
import { SAMPLE_NGOS } from '../../data/landingData';

export default function NgoDirectoryPage() {
  const [ngos, setNgos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [usingDemo, setUsingDemo] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  useEffect(() => {
    let active = true;
    const loadNgos = async () => {
      setLoading(true);
      try {
        const { data } = await api.get('/ngos');
        if (!active) return;
        if (Array.isArray(data?.ngos) && data.ngos.length > 0) {
          setNgos(data.ngos);
          setUsingDemo(false);
        } else {
          setNgos(SAMPLE_NGOS);
          setUsingDemo(true);
        }
      } catch {
        if (!active) return;
        setNgos(SAMPLE_NGOS);
        setUsingDemo(true);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadNgos();
    return () => {
      active = false;
    };
  }, []);

  const filtered = ngos.filter((ngo) => {
    const matchesSearch =
      !search.trim() ||
      ngo.organizationName?.toLowerCase().includes(search.toLowerCase()) ||
      (ngo.address || ngo.location || '').toLowerCase().includes(search.toLowerCase()) ||
      (ngo.description || ngo.requirements || '').toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === 'ALL' || ngo.verificationStatus === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="bg-cream py-14 sm:py-20">
      <Container>
        <SectionHeading
          eyebrow={usingDemo ? 'Sample Demo Directory' : 'Partner Directory'}
          title="NGOs & Winter Relief Shelters"
          subtitle="Browse partner organizations, inspect current winter supply needs, and check admin verification status."
        />

        {usingDemo && (
          <div className="mx-auto mt-6 max-w-2xl rounded-xl border border-gold/40 bg-gold-light/60 px-4 py-3 text-center text-xs font-medium text-forest-dark">
            Showing sample demo NGOs because no live NGO records are loaded yet. Start the backend server or register an NGO to view live records.
          </div>
        )}

        <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal/50" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search NGO name, area, or winter needs..."
              className="w-full rounded-xl border border-forest/15 bg-white py-2.5 pl-10 pr-4 text-sm text-charcoal focus:border-forest focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {['ALL', 'Verified', 'Pending Verification'].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                  statusFilter === status
                    ? 'bg-forest text-cream'
                    : 'bg-white text-forest border border-forest/15 hover:bg-soft-green'
                }`}
              >
                {status === 'ALL' ? 'All NGOs' : status}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="py-16">
            <Spinner label="Loading partner NGOs..." size="lg" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-10">
            <EmptyState
              title="No matching NGOs found"
              description="Try clearing your search filter or register a new NGO shelter partner."
              action={
                <Button to="/register?role=ngo" variant="primary" size="sm">
                  Register an NGO
                </Button>
              }
            />
          </div>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((ngo) => (
              <Card key={ngo.ngoId || ngo.id} variant="white" hover className="p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <StatusBadge status={ngo.verificationStatus} />
                    {ngo.verificationStatus === 'Verified' ? (
                      <ShieldCheck className="h-4 w-4 text-emerald-700" />
                    ) : (
                      <Clock className="h-4 w-4 text-amber-700" />
                    )}
                  </div>

                  <h3 className="mt-4 text-lg font-bold text-forest">
                    {ngo.organizationName}
                  </h3>

                  <p className="mt-2 flex items-start gap-2 text-sm text-charcoal/75">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-hover" />
                    <span>{ngo.address || ngo.location}</span>
                  </p>

                  {ngo.contact && (
                    <p className="mt-1.5 flex items-center gap-2 text-sm text-charcoal/75">
                      <Phone className="h-4 w-4 shrink-0 text-gold-hover" />
                      <span>{ngo.contact}</span>
                    </p>
                  )}

                  <div className="mt-4 rounded-xl bg-soft-green/70 p-3.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-forest/75">
                      Focus &amp; Needs
                    </p>
                    <p className="mt-1 text-sm text-forest">
                      {ngo.description || ngo.requirements}
                    </p>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-forest/10 flex items-center justify-between">
                  <span className="text-xs text-charcoal/60">
                    {ngo.openRequestsCount !== undefined
                      ? `${ngo.openRequestsCount} active need request(s)`
                      : 'Winter Shelter Partner'}
                  </span>
                  <Button to="/register?role=donor" variant="ghost" size="sm">
                    Donate
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </Container>
    </div>
  );
}
