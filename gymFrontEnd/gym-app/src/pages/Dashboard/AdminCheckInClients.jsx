import { useEffect, useRef, useState } from 'react';
import { Search, ScanLine, UserRound, MapPin, CalendarDays, Clock3, Check, ArrowRight, Maximize2, Minimize2, RefreshCw, X, ShieldCheck, History } from 'lucide-react';
import { API_BASE_URL } from '../../config';
import { adminApi } from '../../services/adminApi';
import AdminPageHeading from '../../components/Admin/AdminPageHeading';
import AdminModal from '../../components/Admin/AdminModal';
import DetailImage from '../../components/Details/DetailImage';
import '../../components/Admin/checkin.css';

const dateLabel = value => value ? new Date(value).toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
const timeLabel = value => value ? new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—';
const dateInput = value => `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, '0')}-${String(value.getDate()).padStart(2, '0')}`;
const imageUrl = url => !url ? null : /^https?:\/\//i.test(url) ? url : `${API_BASE_URL}${url.startsWith('/') ? '' : '/'}${url}`;
const canRecord = history => !history.length || Date.now() - Math.max(...history.map(row => new Date(row.checkedAt).getTime())) >= 5 * 60 * 60 * 1000;
const messageOf = (error, fallback) => typeof error.response?.data === 'string' ? error.response.data : error.response?.data?.error || fallback;

export default function AdminCheckInClients() {
    const [query, setQuery] = useState({ clientId: '', firstName: '', lastName: '', gymId: '' });
    const [gyms, setGyms] = useState([]);
    const [matches, setMatches] = useState([]);
    const [client, setClient] = useState(null);
    const [membership, setMembership] = useState(null);
    const [memberships, setMemberships] = useState([]);
    const [attendance, setAttendance] = useState([]);
    const [historyErrors, setHistoryErrors] = useState({});
    const [busy, setBusy] = useState(false);
    const [actionBusy, setActionBusy] = useState(false);
    const [notice, setNotice] = useState(null);
    const [scanMode, setScanMode] = useState(false);
    const [fullscreen, setFullscreen] = useState(false);
    const [renewOpen, setRenewOpen] = useState(false);
    const [renew, setRenew] = useState({ startDate: '', endDate: '', price: 100 });
    const [renewError, setRenewError] = useState('');
    const [historyTab, setHistoryTab] = useState('attendance');
    const [month, setMonth] = useState(String(new Date().getMonth() + 1));
    const [year, setYear] = useState(String(new Date().getFullYear()));
    const [membershipYear, setMembershipYear] = useState('');
    const pageRef = useRef(null), inputRef = useRef(null), requestRef = useRef(0), actionRef = useRef(false);

    useEffect(() => {
        let active = true;
        const requests = requestRef;
        adminApi.getGyms().then(({ data }) => { if (active) setGyms(data || []); }).catch(() => { if (active) setNotice({ type: 'error', text: 'Gym filters could not load. You can still search by member ID or name.' }); });
        const onFullscreen = () => setFullscreen(document.fullscreenElement === pageRef.current);
        document.addEventListener('fullscreenchange', onFullscreen);
        inputRef.current?.focus();
        return () => { active = false; requests.current++; document.removeEventListener('fullscreenchange', onFullscreen); };
    }, []);

    const loadMember = async (member, ticket) => {
        setClient(member); setAttendance([]); setMembership(null); setMemberships([]); setHistoryErrors({});
        const results = await Promise.allSettled([
            adminApi.getClientMembership(member.id), adminApi.getClientMembershipHistory(member.id), adminApi.getClientAttendance(member.id),
        ]);
        if (ticket !== requestRef.current) return null;
        const [info, plans, visits] = results;
        setMembership(info.status === 'fulfilled' ? info.value.data : null);
        setMemberships(plans.status === 'fulfilled' ? plans.value.data || [] : []);
        const history = visits.status === 'fulfilled' ? visits.value.data || [] : null;
        setAttendance(history || []);
        setHistoryErrors({ membership: info.status === 'rejected', memberships: plans.status === 'rejected', attendance: visits.status === 'rejected' });
        return history;
    };

    const recordVisit = async (member, history) => {
        if (actionRef.current || !member || history === null) return;
        if (!canRecord(history)) { setNotice({ type: 'info', text: 'This member has already checked in within the last 5 hours.' }); return; }
        actionRef.current = true; setActionBusy(true);
        try {
            await adminApi.createAttendance(member.id);
            setNotice({ type: 'success', text: `${member.firstName} ${member.lastName} is checked in. Have a great session!` });
            try { const { data } = await adminApi.getClientAttendance(member.id); setAttendance(data || []); }
            catch { setHistoryErrors(previous => ({ ...previous, attendance: true })); setNotice({ type: 'success', text: 'Check-in saved. Refresh the member record to reload attendance history.' }); }
            setQuery(previous => ({ ...previous, clientId: '' })); inputRef.current?.focus();
        } catch (error) { setNotice({ type: 'error', text: messageOf(error, 'Check-in could not be recorded. Please try again.') }); }
        finally { actionRef.current = false; setActionBusy(false); }
    };

    const search = async event => {
        event.preventDefault();
        if (busy || actionBusy) return;
        if (!query.clientId.trim() && !query.firstName.trim() && !query.lastName.trim()) { setNotice({ type: 'error', text: 'Enter a member ID or name to start.' }); inputRef.current?.focus(); return; }
        const ticket = ++requestRef.current;
        setBusy(true); setNotice(null); setMatches([]); setClient(null);
        try {
            const params = Object.fromEntries(Object.entries(query).filter(([, value]) => value.trim()).map(([key, value]) => [key, value.trim()]));
            const { data } = await adminApi.searchClients(params);
            if (ticket !== requestRef.current) return;
            const found = data || [];
            if (!found.length) { setNotice({ type: 'info', text: 'No members found. Check the details or try another name.' }); return; }
            if (found.length > 1) { setMatches(found); return; }
            const history = await loadMember(found[0], ticket);
            if (ticket === requestRef.current && scanMode && query.clientId.trim() && history !== null) await recordVisit(found[0], history);
        } catch { if (ticket === requestRef.current) setNotice({ type: 'error', text: 'Member search is unavailable. Please try again.' }); }
        finally { if (ticket === requestRef.current) setBusy(false); }
    };

    const selectMember = async member => {
        const ticket = ++requestRef.current; setBusy(true); setMatches([]); setNotice(null);
        try { await loadMember(member, ticket); } finally { if (ticket === requestRef.current) setBusy(false); }
    };
    const clear = () => { requestRef.current++; setBusy(false); setClient(null); setMatches([]); setNotice(null); setQuery({ clientId: '', firstName: '', lastName: '', gymId: query.gymId }); inputRef.current?.focus(); };
    const openRenew = () => { const start = new Date(), end = new Date(); end.setMonth(end.getMonth() + 1); setRenew({ startDate: dateInput(start), endDate: dateInput(end), price: 100 }); setRenewError(''); setRenewOpen(true); };
    const renewMembership = async event => {
        event.preventDefault();
        if (actionRef.current) return;
        if (renew.endDate < renew.startDate) { setRenewError('The end date must be on or after the start date.'); return; }
        actionRef.current = true; setActionBusy(true); setRenewError('');
        try {
            await adminApi.renewMembership(client.id, { ...renew, price: Number(renew.price) });
            setRenewOpen(false); setNotice({ type: 'success', text: 'Membership renewed successfully.' });
            await loadMember(client, ++requestRef.current);
        } catch (error) { setRenewError(messageOf(error, 'Membership could not be renewed. Please try again.')); }
        finally { actionRef.current = false; setActionBusy(false); }
    };
    const toggleFullscreen = async () => { try { if (document.fullscreenElement) await document.exitFullscreen(); else await pageRef.current.requestFullscreen(); } catch { setNotice({ type: 'error', text: 'Fullscreen is unavailable in this browser.' }); } };
    const lastVisit = [...attendance].sort((a, b) => new Date(b.checkedAt) - new Date(a.checkedAt))[0];
    const remaining = membership?.remainingDays;
    const expired = membership?.isExpired;
    const status = historyErrors.membership ? 'Unavailable' : !membership?.membership ? 'No membership' : expired ? 'Expired' : remaining <= 7 ? 'Expiring soon' : 'Active';
    const filteredVisits = attendance.filter(row => { const date = new Date(row.checkedAt); return date.getFullYear() === Number(year) && (!month || date.getMonth() + 1 === Number(month)); });
    const filteredPlans = memberships.filter(row => !membershipYear || new Date(row.startDate).getFullYear() === Number(membershipYear));
    const years = [...new Set([new Date().getFullYear(), ...attendance.map(row => new Date(row.checkedAt).getFullYear()), ...memberships.map(row => new Date(row.startDate).getFullYear())])].sort((a, b) => b - a);

    return <div ref={pageRef} className={`admin-checkin ${fullscreen ? 'is-fullscreen' : ''}`}>
        <AdminPageHeading title="Member check-in" eyebrow="THE FRONT DESK" description="A warm welcome. A stronger session. Every visit starts here.">
            <button className="admin-button secondary" onClick={toggleFullscreen}>{fullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}{fullscreen ? 'Exit fullscreen' : 'Focus mode'}</button>
        </AdminPageHeading>
        <section className="checkin-search-panel" aria-labelledby="find-member-heading">
            <div className="checkin-search-intro"><span className="checkin-icon"><ScanLine size={23} /></span><div><h2 id="find-member-heading">Find a member</h2><p>Enter a member ID, scan a card, or search by name.</p></div><label className="checkin-scan-toggle"><input type="checkbox" checked={scanMode} onChange={event => setScanMode(event.target.checked)} disabled={busy || actionBusy} /><span>Quick check-in<small>Record attendance after an ID search</small></span></label></div>
            <form onSubmit={search} className="checkin-search-form"><fieldset disabled={busy || actionBusy}>
                <div className="checkin-id-field"><label htmlFor="checkin-id">Member ID</label><div><ScanLine size={18} /><input id="checkin-id" ref={inputRef} inputMode="numeric" pattern="[0-9]+" value={query.clientId} onChange={event => setQuery({ ...query, clientId: event.target.value })} placeholder="Scan or enter ID" /></div></div>
                <div><label htmlFor="checkin-first">First name</label><input id="checkin-first" value={query.firstName} onChange={event => setQuery({ ...query, firstName: event.target.value })} placeholder="First name" /></div>
                <div><label htmlFor="checkin-last">Last name</label><input id="checkin-last" value={query.lastName} onChange={event => setQuery({ ...query, lastName: event.target.value })} placeholder="Last name" /></div>
                <div><label htmlFor="checkin-gym">Gym location</label><select id="checkin-gym" value={query.gymId} onChange={event => setQuery({ ...query, gymId: event.target.value })}><option value="">All locations</option>{gyms.map(gym => <option key={gym.id} value={gym.id}>{gym.name}</option>)}</select></div>
                <button className="admin-button" type="submit"><Search size={16} />{busy ? 'Searching…' : 'Find member'}</button>
            </fieldset></form>
        </section>
        {notice && <div className={`checkin-notice ${notice.type}`} role={notice.type === 'error' ? 'alert' : 'status'}>{notice.type === 'success' && <Check size={18} />}<p>{notice.text}</p><button aria-label="Dismiss message" onClick={() => setNotice(null)}><X size={16} /></button></div>}
        {matches.length > 0 && <section className="checkin-matches"><h2>{matches.length} members found</h2><p>Select the right member before recording a visit.</p><div>{matches.map(member => <button key={member.id} onClick={() => selectMember(member)}><UserRound size={20} /><span><strong>{member.firstName} {member.lastName}</strong><small>ID {member.id} · {member.gym?.name || 'No gym assigned'}</small></span><ArrowRight size={17} /></button>)}</div></section>}
        {!client && !matches.length && <section className="checkin-ready" aria-live="polite"><div className="checkin-ready-symbol"><ScanLine size={44} strokeWidth={1.1} /></div><p className="admin-eyebrow">{busy ? 'FINDING YOUR MEMBER' : 'READY FOR THE NEXT SESSION'}</p><h2>{busy ? 'Looking up member details…' : 'Let’s welcome them in.'}</h2><p>Search for a member to see their profile, membership, and recent visits.</p><div><span><Search size={15} />01 · Find member</span><span><ShieldCheck size={15} />02 · Review membership</span><span><Check size={15} />03 · Record visit</span></div></section>}
        {client && <>
            <section className="checkin-member" aria-busy={busy}>
                <div className="checkin-identity"><div className="checkin-portrait"><DetailImage src={imageUrl(client.profilePictureUrl)} alt={`${client.firstName} ${client.lastName}`} /></div><span className="checkin-member-id">MEMBER #{client.id}</span><h2>{client.firstName}<br />{client.lastName}</h2><p><MapPin size={13} />{client.gym?.name || 'No gym assigned'}</p></div>
                <div className="checkin-member-body"><div className="checkin-member-heading"><div><p className="admin-eyebrow">MEMBERSHIP AT A GLANCE</p><h2>Ready for today’s session?</h2></div><button className="checkin-text-button" onClick={clear} disabled={busy || actionBusy}><X size={15} />Next member</button></div>
                    <div className="checkin-status-row"><span className={`checkin-status ${historyErrors.membership || !membership?.membership ? 'is-unknown' : expired ? 'is-expired' : remaining <= 7 ? 'is-warning' : ''}`}>{busy ? 'Loading membership…' : status}</span>{membership?.membership && !busy && <span>{expired ? `Expired ${Math.abs(remaining)} days ago` : `${remaining} days remaining`}</span>}</div>
                    <div className="checkin-facts"><div><CalendarDays size={17} /><span>Membership ends<strong>{busy ? '…' : dateLabel(membership?.expirationDate)}</strong></span></div><div><Clock3 size={17} /><span>Last check-in<strong>{busy ? '…' : historyErrors.attendance ? 'Unavailable' : lastVisit ? `${dateLabel(lastVisit.checkedAt)} · ${timeLabel(lastVisit.checkedAt)}` : 'No visits yet'}</strong></span></div></div>
                    <dl className="checkin-contact"><div><dt>Email</dt><dd>{client.email || '—'}</dd></div><div><dt>Phone</dt><dd>{client.phoneNumber || '—'}</dd></div><div><dt>Membership</dt><dd>{membership?.membership?.type || '—'}</dd></div></dl>
                    <div className="checkin-member-actions"><button className="admin-button checkin-record" onClick={() => recordVisit(client, attendance)} disabled={busy || actionBusy || historyErrors.attendance || !canRecord(attendance)}><Check size={17} />{actionBusy ? 'Saving…' : !canRecord(attendance) ? 'Already checked in' : 'Record check-in'}<ArrowRight size={17} /></button><button className="admin-button secondary" onClick={openRenew} disabled={busy || actionBusy}>Renew membership</button></div>
                    {historyErrors.attendance ? <p className="checkin-action-note">Attendance is unavailable. Refresh the member record before recording a visit.</p> : !canRecord(attendance) && <p className="checkin-action-note">A new visit can be recorded 5 hours after the most recent check-in.</p>}
                </div>
            </section>
            <section className="checkin-history"><div className="checkin-history-header"><div className="checkin-tabs" role="tablist" aria-label="Member history"><button role="tab" aria-selected={historyTab === 'attendance'} aria-controls="checkin-history-panel" onClick={() => setHistoryTab('attendance')}><History size={16} />Visit history<span>{attendance.length}</span></button><button role="tab" aria-selected={historyTab === 'memberships'} aria-controls="checkin-history-panel" onClick={() => setHistoryTab('memberships')}><CalendarDays size={16} />Memberships<span>{memberships.length}</span></button></div><button className="checkin-text-button" disabled={busy || actionBusy} onClick={() => selectMember(client)}><RefreshCw size={14} className={busy ? 'animate-spin' : ''} />Refresh</button></div>
                <div className="checkin-history-filters">{historyTab === 'attendance' ? <><label>Year<select value={year} onChange={event => setYear(event.target.value)}>{years.map(value => <option key={value}>{value}</option>)}</select></label><label>Month<select value={month} onChange={event => setMonth(event.target.value)}><option value="">All months</option>{Array.from({ length: 12 }, (_, i) => <option key={i} value={i + 1}>{new Date(2026, i).toLocaleString(undefined, { month: 'long' })}</option>)}</select></label></> : <label>Membership year<select value={membershipYear} onChange={event => setMembershipYear(event.target.value)}><option value="">All years</option>{years.map(value => <option key={value}>{value}</option>)}</select></label>}</div>
                <div id="checkin-history-panel" role="tabpanel" className="overflow-x-auto">{busy ? <p className="checkin-history-empty" role="status">Loading history…</p> : historyErrors[historyTab] ? <p className="checkin-history-empty" role="alert">This history could not be loaded. Use Refresh to try again.</p> : historyTab === 'attendance' ? <table><thead><tr><th>Date</th><th>Check-in time</th><th>Status</th></tr></thead><tbody>{filteredVisits.length ? filteredVisits.map((visit, index) => <tr key={visit.id || index}><td>{dateLabel(visit.checkedAt)}</td><td>{timeLabel(visit.checkedAt)}</td><td><span className="checkin-present"><Check size={12} />Present</span></td></tr>) : <tr><td colSpan={3} className="checkin-history-empty">No visits in this period.</td></tr>}</tbody></table> : <table><thead><tr><th>Start date</th><th>End date</th><th>Amount</th><th>Status</th></tr></thead><tbody>{filteredPlans.length ? filteredPlans.map((plan, index) => <tr key={plan.id || index}><td>{dateLabel(plan.startDate)}</td><td>{dateLabel(plan.endDate)}</td><td>MAD {Number(plan.price).toFixed(2)}</td><td>{plan.endDate < dateInput(new Date()) ? 'Expired' : plan.startDate > dateInput(new Date()) ? 'Upcoming' : 'Active'}</td></tr>) : <tr><td colSpan={4} className="checkin-history-empty">No memberships in this period.</td></tr>}</tbody></table>}</div>
            </section>
        </>}
        {renewOpen && <AdminModal label="Renew membership" size="small" busy={actionBusy} onClose={() => setRenewOpen(false)}><div><div className="flex items-center justify-between"><h3>Renew membership</h3><button aria-label="Close renewal" disabled={actionBusy} onClick={() => setRenewOpen(false)}><X size={17} /></button></div><form onSubmit={renewMembership} className="checkin-renew-form"><p>Renew the membership for <strong>{client.firstName} {client.lastName}</strong>.</p>{renewError && <p role="alert" className="checkin-notice error">{renewError}</p>}<fieldset disabled={actionBusy}><label>Start date<input type="date" value={renew.startDate} onChange={event => setRenew({ ...renew, startDate: event.target.value })} required /></label><label>End date<input type="date" min={renew.startDate} value={renew.endDate} onChange={event => setRenew({ ...renew, endDate: event.target.value })} required /></label><label>Price (MAD)<input type="number" min="0" step="0.01" value={renew.price} onChange={event => setRenew({ ...renew, price: event.target.value })} required /></label></fieldset><div><button type="button" className="admin-button secondary" disabled={actionBusy} onClick={() => setRenewOpen(false)}>Cancel</button><button className="admin-button" disabled={actionBusy}>{actionBusy ? 'Saving…' : 'Confirm renewal'}</button></div></form></div></AdminModal>}
    </div>;
}
