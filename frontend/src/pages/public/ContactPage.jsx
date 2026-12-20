import { useState } from 'react';
import { Mail, MapPin, Phone, Send, CheckCircle2 } from 'lucide-react';
import Container from '../../components/ui/Container';
import SectionHeading from '../../components/ui/SectionHeading';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import api from '../../services/api';

export default function ContactPage() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    topic: 'General Inquiry',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setError('Please complete all required fields.');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/public/contact', form);
      setSubmitted(true);
      setForm({ name: '', email: '', topic: 'General Inquiry', message: '' });
    } catch (err) {
      setError(
        err.response?.data?.error ||
          'Could not reach the backend server right now. Start the local API server and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-cream py-14 sm:py-20">
      <Container>
        <SectionHeading
          eyebrow="Get In Touch"
          title="Coordinate With the BlanketRun Team"
          subtitle="Have questions about bulk winter drives, NGO onboarding, or volunteer pickup coverage? Reach out below."
        />

        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-5">
            <Card variant="forest" className="p-7">
              <h3 className="text-xl font-bold text-cream">Winter Dispatch Desk</h3>
              <p className="mt-2 text-sm text-cream/80">
                Available for shelter onboarding questions, volunteer verification support, and seasonal drive partnerships.
              </p>

              <div className="mt-6 space-y-4 text-sm text-cream/90">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 text-gold shrink-0" />
                  <span>Bhopal, Madhya Pradesh, India</span>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="h-5 w-5 text-gold shrink-0" />
                  <a href="mailto:blanketrun.team@gmail.com" className="hover:text-gold">
                    blanketrun.team@gmail.com
                  </a>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="h-5 w-5 text-gold shrink-0" />
                  <a href="tel:+917224014511" className="hover:text-gold">
                    +91 7224014511
                  </a>
                </div>
              </div>
            </Card>
          </div>

          <div className="lg:col-span-7">
            <Card variant="white" className="p-7 sm:p-8">
              {submitted ? (
                <div className="py-8 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 text-xl font-bold text-forest">Inquiry Recorded</h3>
                  <p className="mt-2 text-sm text-charcoal/75">
                    Your message has been logged in the BlanketRun coordination queue.
                  </p>
                  <Button
                    className="mt-6"
                    variant="outline"
                    onClick={() => setSubmitted(false)}
                  >
                    Send Another Message
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <h3 className="text-xl font-bold text-forest">Send a Message</h3>

                  {error && (
                    <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
                      {error}
                    </div>
                  )}

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-forest/80">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="Aarav Mehta"
                        className="mt-1.5 w-full rounded-xl border border-forest/15 bg-cream-light/40 px-4 py-2.5 text-sm focus:border-forest focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-forest/80">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="you@example.org"
                        className="mt-1.5 w-full rounded-xl border border-forest/15 bg-cream-light/40 px-4 py-2.5 text-sm focus:border-forest focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-forest/80">
                      Topic
                    </label>
                    <select
                      value={form.topic}
                      onChange={(e) => setForm({ ...form, topic: e.target.value })}
                      className="mt-1.5 w-full rounded-xl border border-forest/15 bg-cream-light/40 px-4 py-2.5 text-sm focus:border-forest focus:bg-white focus:outline-none"
                    >
                      <option>General Inquiry</option>
                      <option>Bulk / Corporate Winter Drive</option>
                      <option>NGO Verification Support</option>
                      <option>Volunteer Logistics</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-forest/80">
                      Message *
                    </label>
                    <textarea
                      rows={4}
                      required
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder="Tell us how you'd like to collaborate or ask a question..."
                      className="mt-1.5 w-full rounded-xl border border-forest/15 bg-cream-light/40 px-4 py-2.5 text-sm focus:border-forest focus:bg-white focus:outline-none"
                    />
                  </div>

                  <Button type="submit" variant="primary" size="lg" disabled={submitting}>
                    <Send className="h-4 w-4" />
                    {submitting ? 'Submitting...' : 'Submit Inquiry'}
                  </Button>
                </form>
              )}
            </Card>
          </div>
        </div>
      </Container>
    </div>
  );
}
