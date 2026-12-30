import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { ArrowLeft, Check, ExternalLink, LogOut, Pencil, Plus, Save, Trash2 } from 'lucide-react';
import { seedItems, seedProfile } from '../data/seed';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { ContentKind, PortfolioItem, SiteProfile, Theme } from '../types';
import { ThemeToggle } from '../components/ThemeToggle';

interface Props {
  theme: Theme;
  onToggleTheme: () => void;
  onBack: () => void;
}

const kinds: { value: ContentKind; label: string }[] = [
  { value: 'project', label: 'Projects' }, { value: 'skill', label: 'Skills' },
  { value: 'experience', label: 'Experience' }, { value: 'achievement', label: 'Achievements' },
  { value: 'certification', label: 'Certifications' },
];

const emptyItem = (): Omit<PortfolioItem, 'id'> => ({
  kind: 'project', title: '', subtitle: '', description: '', image_url: '', link_url: '', secondary_link_url: '',
  tags: [], start_date: '', end_date: '', featured: false, sort_order: 0, published: true,
});

export function AdminPage({ theme, onToggleTheme, onBack }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [userId, setUserId] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [activeTab, setActiveTab] = useState<'profile' | ContentKind>('profile');
  const [profile, setProfile] = useState<SiteProfile>(seedProfile);
  const [items, setItems] = useState<PortfolioItem[]>([]);
  const [editing, setEditing] = useState<PortfolioItem | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [form, setForm] = useState<Omit<PortfolioItem, 'id'>>(emptyItem());
  const [saving, setSaving] = useState(false);

  const filteredItems = useMemo(() => items.filter((item) => item.kind === activeTab).sort((a, b) => a.sort_order - b.sort_order), [items, activeTab]);

  async function loadAdminData(id: string) {
    if (!supabase) return;
    const [profileResult, itemsResult] = await Promise.all([
      supabase.from('site_profile').select('*').eq('owner_id', id).maybeSingle(),
      supabase.from('portfolio_items').select('*').order('sort_order', { ascending: true }),
    ]);
    if (profileResult.error) throw profileResult.error;
    if (itemsResult.error) throw itemsResult.error;
    setProfile((profileResult.data as SiteProfile | null) ?? { ...seedProfile, owner_id: id });
    setItems((itemsResult.data as PortfolioItem[]) ?? []);
  }

  async function checkSession() {
    if (!supabase) { setChecking(false); return; }
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) { setChecking(false); return; }
    const { data: adminRow, error: adminError } = await supabase
      .from('portfolio_admins').select('user_id').eq('user_id', session.user.id).maybeSingle();
    if (adminError || !adminRow) {
      await supabase.auth.signOut();
      setError('This account is not on the portfolio admin allowlist. Add its user ID to portfolio_admins in Supabase.');
      setChecking(false);
      return;
    }
    setUserId(session.user.id);
    try { await loadAdminData(session.user.id); }
    catch (loadError) { setError(loadError instanceof Error ? loadError.message : 'Could not load admin data.'); }
    setChecking(false);
  }

  useEffect(() => {
    void checkSession();
    if (!supabase) return;
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) setUserId(null);
    });
    return () => authListener.subscription.unsubscribe();
    // Initial session check only; auth state is observed separately.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleLogin(event: FormEvent) {
    event.preventDefault();
    if (!supabase) return;
    setError(''); setNotice(''); setChecking(true);
    const { data, error: loginError } = await supabase.auth.signInWithPassword({ email, password });
    if (loginError || !data.user) {
      setError(loginError?.message ?? 'Login failed.'); setChecking(false); return;
    }
    const { data: adminRow, error: adminError } = await supabase
      .from('portfolio_admins').select('user_id').eq('user_id', data.user.id).maybeSingle();
    if (adminError || !adminRow) {
      await supabase.auth.signOut();
      setError('Signed in, but this account is not an authorised portfolio admin.');
      setChecking(false); return;
    }
    setUserId(data.user.id);
    try { await loadAdminData(data.user.id); }
    catch (loadError) { setError(loadError instanceof Error ? loadError.message : 'Could not load content.'); }
    setChecking(false);
  }

  async function handleLogout() {
    await supabase?.auth.signOut();
    setUserId(null); setItems([]); setNotice('You have been signed out.');
  }

  async function saveProfile(event: FormEvent) {
    event.preventDefault();
    if (!supabase || !userId) return;
    setSaving(true); setError(''); setNotice('');
    const payload = { ...profile, owner_id: userId, updated_at: new Date().toISOString() };
    const { data, error: saveError } = await supabase.from('site_profile').upsert(payload, { onConflict: 'owner_id' }).select().single();
    if (saveError) setError(saveError.message);
    else { setProfile(data as SiteProfile); setNotice('Profile saved and published.'); }
    setSaving(false);
  }

  function startNewItem() {
    setEditorOpen(true);
    setEditing(null);
    setForm({ ...emptyItem(), kind: activeTab === 'profile' ? 'project' : activeTab, sort_order: filteredItems.length + 1 });
  }

  function startEdit(item: PortfolioItem) {
    setEditorOpen(true);
    setEditing(item);
    setForm({ ...item, tags: item.tags ?? [] });
  }

  async function saveItem(event: FormEvent) {
    event.preventDefault();
    if (!supabase || !userId) return;
    setSaving(true); setError(''); setNotice('');
    const payload = { ...form, owner_id: userId, tags: form.tags ?? [] };
    const query = editing
      ? supabase.from('portfolio_items').update(payload).eq('id', editing.id).select().single()
      : supabase.from('portfolio_items').insert(payload).select().single();
    const { data, error: saveError } = await query;
    if (saveError) setError(saveError.message);
    else {
      setItems((current) => editing ? current.map((item) => item.id === editing.id ? data as PortfolioItem : item) : [...current, data as PortfolioItem]);
      setEditing(null); setEditorOpen(false); setForm(emptyItem()); setNotice(editing ? 'Item updated and saved.' : 'New item added and saved.');
    }
    setSaving(false);
  }

  async function importStarterContent() {
    if (!supabase || !userId) return;
    setSaving(true); setError(''); setNotice('');
    const payload = seedItems.map(({ id: _seedId, ...item }) => ({ ...item, owner_id: userId }));
    const { data, error: importError } = await supabase.from('portfolio_items').insert(payload).select();
    if (importError) setError(importError.message);
    else { setItems((data as PortfolioItem[]) ?? []); setNotice('Starter projects, skills, experience, achievements, and certifications imported. Edit them to match your final details.'); }
    setSaving(false);
  }

  async function deleteItem(item: PortfolioItem) {
    if (!supabase || !window.confirm(`Delete “${item.title}”? This cannot be undone.`)) return;
    const { error: deleteError } = await supabase.from('portfolio_items').delete().eq('id', item.id);
    if (deleteError) setError(deleteError.message);
    else { setItems((current) => current.filter((entry) => entry.id !== item.id)); setNotice('Item deleted.'); if (editing?.id === item.id) { setEditing(null); setEditorOpen(false); } }
  }

  if (!isSupabaseConfigured) {
    return <div className="admin-shell"><div className="admin-topbar"><button className="back-link" onClick={onBack}><ArrowLeft size={16} /> Back to portfolio</button><ThemeToggle theme={theme} onToggle={onToggleTheme} /></div><div className="admin-center"><div className="admin-login-card"><span className="eyebrow">PORTFOLIO CMS</span><h1>Connect your content workspace.</h1><p>The admin dashboard is included, but Supabase is not configured yet. Add your project URL and public anon key to <code>.env</code>, run the SQL setup, and restart the development server.</p><div className="setup-checklist"><span>01 · Create a Supabase project</span><span>02 · Run <code>supabase/schema.sql</code></span><span>03 · Configure <code>.env</code> and create an admin user</span></div></div></div></div>;
  }

  if (checking) return <div className="admin-shell"><div className="admin-center"><div className="loading-card">Checking your admin session…</div></div></div>;

  if (!userId) {
    return <div className="admin-shell"><div className="admin-topbar"><button className="back-link" onClick={onBack}><ArrowLeft size={16} /> Back to portfolio</button><ThemeToggle theme={theme} onToggle={onToggleTheme} /></div><div className="admin-center"><form className="admin-login-card" onSubmit={handleLogin}><span className="eyebrow">PRIVATE WORKSPACE</span><h1>Welcome back.</h1><p>Sign in with the admin account you created in Supabase.</p>{error && <div className="alert alert-error">{error}</div>}<label>Email address<input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" /></label><label>Password<input required type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Your password" /></label><button className="button button-primary full-button" type="submit">Sign in <ExternalLink size={15} /></button><p className="form-hint">Public sign-ups should remain disabled. Only the account explicitly added to the admin allowlist can edit content.</p></form></div></div>;
  }

  return (
    <div className="admin-shell">
      <header className="admin-topbar"><button className="back-link" onClick={onBack}><ArrowLeft size={16} /> View public portfolio</button><div className="admin-top-actions"><span className="admin-session"><span className="availability-dot" /> ADMIN SESSION</span><ThemeToggle theme={theme} onToggle={onToggleTheme} /><button className="icon-button" onClick={handleLogout} title="Sign out" aria-label="Sign out"><LogOut size={17} /></button></div></header>
      <div className="admin-layout">
        <aside className="admin-sidebar"><div className="admin-brand"><span className="wordmark-mark">H.</span><div><strong>Content Studio</strong><small>Portfolio management</small></div></div><span className="sidebar-label">MANAGE CONTENT</span><button className={`sidebar-tab ${activeTab === 'profile' ? 'active' : ''}`} onClick={() => { setActiveTab('profile'); setEditing(null); setEditorOpen(false); }}><span>01</span> Profile</button>{kinds.map((kind, index) => <button key={kind.value} className={`sidebar-tab ${activeTab === kind.value ? 'active' : ''}`} onClick={() => { setActiveTab(kind.value); setEditing(null); setEditorOpen(false); }}><span>{String(index + 2).padStart(2, '0')}</span>{kind.label}<small>{items.filter((item) => item.kind === kind.value).length}</small></button>)}<div className="sidebar-foot"><span className="admin-live-dot" /> Changes save to Supabase</div></aside>
        <main className="admin-main">
          <div className="admin-heading"><div><span className="eyebrow">CONTENT MANAGEMENT / {activeTab.toUpperCase()}</span><h1>{activeTab === 'profile' ? 'Your profile' : `${kinds.find((kind) => kind.value === activeTab)?.label} manager`}</h1><p>{activeTab === 'profile' ? 'Update the information visitors see across your portfolio.' : 'Add, update, reorder, or unpublish portfolio content.'}</p></div></div>
          {error && <div className="alert alert-error">{error}</div>}{notice && <div className="alert alert-success"><Check size={16} /> {notice}</div>}
          {activeTab === 'profile' ? <form className="editor-panel" onSubmit={saveProfile}><div className="panel-heading"><div><h2>Public profile details</h2><p>Keep your headline and contact links current.</p></div></div><div className="form-grid"><label>Full name<input required value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} /></label><label>Professional headline<input value={profile.headline} onChange={(e) => setProfile({ ...profile, headline: e.target.value })} /></label><label className="span-two">Short introduction<textarea rows={2} value={profile.intro} onChange={(e) => setProfile({ ...profile, intro: e.target.value })} /></label><label className="span-two">About you<textarea rows={5} value={profile.about} onChange={(e) => setProfile({ ...profile, about: e.target.value })} /></label><label>Email<input type="email" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} placeholder="name@email.com" /></label><label>Location<input value={profile.location} onChange={(e) => setProfile({ ...profile, location: e.target.value })} /></label><label>Degree / qualification<input value={profile.degree} onChange={(e) => setProfile({ ...profile, degree: e.target.value })} /></label><label>College / university<input value={profile.college} onChange={(e) => setProfile({ ...profile, college: e.target.value })} /></label><label>Graduation date / year<input value={profile.graduation} onChange={(e) => setProfile({ ...profile, graduation: e.target.value })} /></label><label>GitHub URL<input type="url" value={profile.github_url} onChange={(e) => setProfile({ ...profile, github_url: e.target.value })} /></label><label>LinkedIn URL<input type="url" value={profile.linkedin_url} onChange={(e) => setProfile({ ...profile, linkedin_url: e.target.value })} /></label><label>Resume PDF URL<input type="url" value={profile.resume_url} onChange={(e) => setProfile({ ...profile, resume_url: e.target.value })} placeholder="Paste a public file URL" /></label><label>Profile image URL<input type="url" value={profile.avatar_url} onChange={(e) => setProfile({ ...profile, avatar_url: e.target.value })} placeholder="Optional image URL" /></label></div><div className="form-footer"><span>Changes are visible on the public site after saving.</span><button className="button button-primary" disabled={saving} type="submit"><Save size={16} /> {saving ? 'Saving…' : 'Save profile'}</button></div></form> : <div className="content-manager"><div className="manager-toolbar"><div><strong>{filteredItems.length} {activeTab}{filteredItems.length === 1 ? '' : ' items'}</strong><span>Only published items appear on the public portfolio.</span></div><div className="toolbar-actions">{items.length === 0 && <button type="button" className="button button-secondary" disabled={saving} onClick={() => void importStarterContent()}>Import starter content</button>}<button type="button" className="button button-primary" onClick={startNewItem}><Plus size={16} /> Add {activeTab}</button></div></div>
            {editorOpen && <form className="editor-panel item-editor" onSubmit={saveItem}><div className="panel-heading"><div><h2>{editing ? `Edit ${editing.title}` : `Add ${activeTab}`}</h2><p>Complete the fields that apply to this content type.</p></div><button type="button" className="text-button" onClick={() => { setEditing(null); setEditorOpen(false); setForm(emptyItem()); }}>Close</button></div><div className="form-grid"><label>Content type<select value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value as ContentKind })}>{kinds.map((kind) => <option value={kind.value} key={kind.value}>{kind.label}</option>)}</select></label><label>Title<input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label><label className="span-two">Subtitle / organisation / category<input value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} /></label><label className="span-two">Description<textarea rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label><label>Tags (comma-separated)<input value={form.tags.join(', ')} onChange={(e) => setForm({ ...form, tags: e.target.value.split(',').map((tag) => tag.trim()).filter(Boolean) })} placeholder="React, Python, SQL" /></label><label>Sort order<input type="number" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })} /></label><label>Start date / year<input value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })} placeholder="e.g. 2025 or 2025-06" /></label><label>End date<input value={form.end_date} onChange={(e) => setForm({ ...form, end_date: e.target.value })} placeholder="Present or 2026" /></label><label>Primary link (GitHub / credential)<input type="url" value={form.link_url} onChange={(e) => setForm({ ...form, link_url: e.target.value })} /></label><label>Secondary link (live demo)<input type="url" value={form.secondary_link_url} onChange={(e) => setForm({ ...form, secondary_link_url: e.target.value })} /></label><label className="span-two">Image URL<input type="url" value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} /></label></div><div className="checkbox-row"><label><input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} /> Published</label><label><input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} /> Featured project</label></div><div className="form-footer"><span>Save to publish your changes to the portfolio.</span><button className="button button-primary" disabled={saving} type="submit"><Save size={16} /> {saving ? 'Saving…' : editing ? 'Update item' : 'Create item'}</button></div></form>}
            <div className="managed-list">{filteredItems.map((item) => <article className="managed-item" key={item.id}><div className="managed-item-status"><span className={item.published ? 'status-published' : 'status-draft'}>{item.published ? 'PUBLISHED' : 'DRAFT'}</span><span>#{item.sort_order}</span></div><div className="managed-item-copy"><strong>{item.title}</strong><span>{item.subtitle || item.description || 'No supporting description yet.'}</span></div><div className="managed-item-actions"><button className="icon-button" aria-label={`Edit ${item.title}`} onClick={() => startEdit(item)}><Pencil size={16} /></button><button className="icon-button danger-icon" aria-label={`Delete ${item.title}`} onClick={() => void deleteItem(item)}><Trash2 size={16} /></button></div></article>)}{!filteredItems.length && <div className="empty-state admin-empty">No {activeTab} yet. Use “Add {activeTab}” to create your first entry.</div>}</div>
          </div>}
        </main>
      </div>
    </div>
  );
}
