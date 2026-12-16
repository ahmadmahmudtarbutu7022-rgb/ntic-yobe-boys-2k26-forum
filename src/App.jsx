import { useEffect, useState } from 'react'
import {
  onAuthStateChanged, signInWithPopup, signOut
} from 'firebase/auth'
import {
  addDoc, collection, doc, onSnapshot, orderBy, query, serverTimestamp,
  setDoc, where
} from 'firebase/firestore'
import { auth, db, googleProvider, firebaseConfigured } from './firebase'
import { MessageCircle, LogOut, ShieldCheck, Send, Users, Wifi, WifiOff } from 'lucide-react'

export default function App() {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [messages, setMessages] = useState([])
  const [pending, setPending] = useState([])
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [online, setOnline] = useState(navigator.onLine)
  const [error, setError] = useState('')

  useEffect(() => {
    const up = () => setOnline(true), down = () => setOnline(false)
    window.addEventListener('online', up); window.addEventListener('offline', down)
    return () => { window.removeEventListener('online', up); window.removeEventListener('offline', down) }
  }, [])

  useEffect(() => {
    if (!auth) return
    return onAuthStateChanged(auth, async current => {
      setUser(current); setProfile(null); setError('')
      if (current && db) {
        // A newly signed-in account is registered as pending. Admin approval is required.
        const { getDoc } = await import('firebase/firestore')
        const ref = doc(db, 'members', current.uid)
        const snap = await getDoc(ref)
        if (!snap.exists()) {
          await setDoc(ref, {
            uid: current.uid, displayName: current.displayName || 'Member',
            email: current.email, photoURL: current.photoURL || '',
            status: 'pending', role: 'member', createdAt: serverTimestamp()
          })
          setProfile({ status: 'pending', role: 'member' })
        } else setProfile(snap.data())
      }
    })
  }, [])

  useEffect(() => {
    if (!user || !db || profile?.status !== 'approved') return
    const q = query(collection(db, 'messages'), orderBy('createdAt', 'asc'))
    return onSnapshot(q, snap => setMessages(snap.docs.map(d => ({ id: d.id, ...d.data() }))),
      err => setError(err.message))
  }, [user, profile?.status])

  useEffect(() => {
    if (!user || !db || profile?.role !== 'admin') return
    const q = query(collection(db, 'members'), where('status', '==', 'pending'))
    return onSnapshot(q, snap => setPending(snap.docs.map(d => ({ id: d.id, ...d.data() }))))
  }, [user, profile?.role])

  async function login() {
    setError('')
    try { await signInWithPopup(auth, googleProvider) }
    catch (e) { setError(e.message) }
  }
  async function sendMessage(e) {
    e.preventDefault()
    const body = message.trim()
    if (!body || !db || !user) return
    setBusy(true); setError('')
    try {
      await addDoc(collection(db, 'messages'), {
        text: body, uid: user.uid, displayName: user.displayName || 'Member',
        photoURL: user.photoURL || '', createdAt: serverTimestamp()
      })
      setMessage('')
    } catch (e) { setError(e.message) }
    finally { setBusy(false) }
  }
  async function approve(member) {
    // Firestore rules allow an existing admin to approve new members.
    await setDoc(doc(db, 'members', member.id), { status: 'approved' }, { merge: true })
  }

  if (!firebaseConfigured) return <SetupScreen />
  if (!user) return <main className="center"><section className="login card">
    <div className="brand-mark">N</div><p className="eyebrow">CLASS OF 2026</p>
    <h1>NTIC Yobe Boys<br/><span>2K26 Forum</span></h1>
    <p className="muted">A private space for our classmates to reconnect, share and keep in touch.</p>
    <button className="primary wide" onClick={login}>Continue with Google</button>
    <p className="tiny muted">Only approved members can enter the forum.</p>
    {error && <p className="error">{error}</p>}
  </section></main>

  return <div className="shell">
    <header className="topbar">
      <div className="brand"><div className="brand-mark small">N</div><div><b>NTIC Yobe Boys</b><small>2K26 Forum</small></div></div>
      <div className="top-actions"><span className="connection">{online ? <Wifi size={15}/> : <WifiOff size={15}/>} {online ? 'Online' : 'Offline'}</span>
        <button className="icon-button" onClick={() => signOut(auth)} title="Sign out"><LogOut size={18}/></button></div>
    </header>
    {!profile ? <div className="center"><p>Loading your membership…</p></div> :
    profile.status !== 'approved' ? <main className="center"><section className="card status-card">
      <ShieldCheck size={38}/><h2>Approval required</h2>
      <p>Your Google account has been registered. An administrator must approve your membership before you can access the forum.</p>
      <p className="muted">{user.email}</p><button className="secondary" onClick={() => signOut(auth)}>Sign out</button>
    </section></main> :
    <main className="content">
      <section className="welcome"><p className="eyebrow">WELCOME BACK</p><h1>What's happening, {user.displayName?.split(' ')[0] || 'Classmate'}?</h1><p className="muted">Your class. Your memories. One community.</p></section>
      <div className="layout">
        <section className="chat card">
          <div className="section-heading"><div><MessageCircle size={19}/><h2>Class group chat</h2></div><span className="live-dot">● Members</span></div>
          <div className="messages">
            {messages.length === 0 && <div className="empty"><Users size={30}/><p>No messages yet. Start the conversation!</p></div>}
            {messages.map(m => <article className={`bubble ${m.uid === user.uid ? 'mine' : ''}`} key={m.id}>
              <b>{m.uid === user.uid ? 'You' : m.displayName}</b><p>{m.text}</p>
              <small>{m.createdAt?.toDate ? m.createdAt.toDate().toLocaleString() : 'Sending…'}</small>
            </article>)}
          </div>
          <form className="composer" onSubmit={sendMessage}>
            <input value={message} onChange={e => setMessage(e.target.value)} placeholder="Write a message…" maxLength={2000}/>
            <button className="primary send" disabled={busy || !message.trim()} aria-label="Send"><Send size={18}/></button>
          </form>
        </section>
        <aside className="side">
          <section className="card profile-card"><img src={user.photoURL || ''} alt="" /><div><b>{user.displayName}</b><small>{user.email}</small><span className="role">{profile.role || 'member'}</span></div></section>
          {profile.role === 'admin' && <section className="card admin-card">
            <div className="section-heading"><ShieldCheck size={18}/><h2>Admin approvals</h2></div>
            <p className="muted tiny">Pending membership requests</p>
            {pending.length === 0 ? <p className="muted">No pending requests.</p> : pending.map(m => <div className="pending" key={m.id}>
              <div><b>{m.displayName}</b><small>{m.email}</small></div><button className="approve" onClick={() => approve(m)}>Approve</button>
            </div>)}
          </section>}
          <section className="card note"><b>Offline mode</b><p>Previously loaded messages are cached on this device. New messages will sync when internet returns.</p></section>
        </aside>
      </div>
    </main>}
    {error && <div className="toast error">{error}</div>}
  </div>
}

function SetupScreen() {
  return <main className="center"><section className="card setup"><div className="brand-mark">N</div><h1>Connect your Firebase project</h1>
    <p className="muted">The app source is ready. Add your Firebase web configuration to <code>.env.local</code>, then restart the development server.</p>
    <code>cp .env.example .env.local</code><p className="tiny muted">See SETUP.md for the complete setup guide.</p>
  </section></main>
}
