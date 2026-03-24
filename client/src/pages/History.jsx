import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

function History() {
  const navigate = useNavigate()
  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchHistory()
  }, [])

  const fetchHistory = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/history')
      setSessions(res.data)
      setLoading(false)
    } catch (err) {
      setError('Failed to load history')
      setLoading(false)
    }
  }

  const handleDelete = async (id, e) => {
    e.stopPropagation()
    try {
      await axios.delete(`http://localhost:5000/api/history/${id}`)
      setSessions(sessions.filter(s => s._id !== id))
    } catch (err) {
      alert('Failed to delete session')
    }
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getMeetingIcon = (type) => {
    const icons = {
      'Team Standup': '🏃',
      '1:1': '👥',
      'Sprint Retrospective': '🔄',
      'Client Call': '📞'
    }
    return icons[type] || '📋'
  }

  if (loading) return (
    <div style={styles.center}>
      <h2>⏳ Loading history...</h2>
    </div>
  )

  if (error) return (
    <div style={styles.center}>
      <h2>❌ {error}</h2>
    </div>
  )

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>📚 Meeting History</h1>
          <p style={styles.subtitle}>Click any meeting to view its full analysis</p>
        </div>
        <button onClick={() => navigate('/')} style={styles.newBtn}>
          + New Analysis
        </button>
      </div>

      {sessions.length === 0 ? (
        <div style={styles.emptyState}>
          <p style={styles.emptyIcon}>📭</p>
          <h2 style={styles.emptyTitle}>No meetings analyzed yet</h2>
          <p style={styles.emptyText}>Go analyze your first meeting!</p>
          <button onClick={() => navigate('/')} style={styles.newBtn}>
            Start Analyzing
          </button>
        </div>
      ) : (
        <div style={styles.list}>
          {sessions.map((session) => (
            <div
              key={session._id}
              style={styles.card}
              onClick={() => navigate(`/results/${session._id}`)}
            >
              <div style={styles.cardLeft}>
                <span style={styles.meetingIcon}>
                  {getMeetingIcon(session.meetingType)}
                </span>
                <div>
                  <p style={styles.transcript}>
                    {session.transcript.substring(0, 80)}...
                  </p>
                  <div style={styles.meta}>
                    <span style={styles.meetingType}>{session.meetingType}</span>
                    <span style={styles.date}>{formatDate(session.createdAt)}</span>
                  </div>
                </div>
              </div>
              <button
                onClick={(e) => handleDelete(session._id, e)}
                style={styles.deleteBtn}
              >
                🗑️
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

const styles = {
  container: { maxWidth: '800px', margin: '0 auto', padding: '40px 20px' },
  center: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60vh' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '32px' },
  title: { fontSize: '28px', fontWeight: 'bold', marginBottom: '8px' },
  subtitle: { color: '#666' },
  newBtn: { padding: '10px 20px', backgroundColor: '#6c63ff', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' },
  list: { display: 'flex', flexDirection: 'column', gap: '12px' },
  card: {
    backgroundColor: 'white', borderRadius: '12px', padding: '20px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)', cursor: 'pointer',
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    transition: 'transform 0.2s',
    border: '1px solid #eee'
  },
  cardLeft: { display: 'flex', alignItems: 'center', gap: '16px', flex: 1 },
  meetingIcon: { fontSize: '32px' },
  transcript: { fontSize: '14px', color: '#333', marginBottom: '6px', lineHeight: '1.4' },
  meta: { display: 'flex', gap: '12px', alignItems: 'center' },
  meetingType: { backgroundColor: '#e8e6ff', color: '#6c63ff', padding: '2px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: 'bold' },
  date: { fontSize: '12px', color: '#999' },
  deleteBtn: { background: 'none', border: 'none', cursor: 'pointer', fontSize: '18px', padding: '8px', borderRadius: '8px' },
  emptyState: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '50vh', gap: '12px' },
  emptyIcon: { fontSize: '64px' },
  emptyTitle: { fontSize: '22px', fontWeight: 'bold' },
  emptyText: { color: '#666', marginBottom: '8px' }
}

export default History
