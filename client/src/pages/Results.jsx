import { useEffect, useState } from 'react'
import { useParams, useLocation, useNavigate } from 'react-router-dom'
import axios from 'axios'
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer
} from 'recharts'

function Results() {
  const { sessionId } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (location.state?.result) {
      setResult(location.state.result)
      setLoading(false)
    } else {
      axios.get(`http://localhost:5000/api/history/${sessionId}`)
        .then(res => {
          setResult(res.data.result)
          setLoading(false)
        })
        .catch(() => {
          setError('Failed to load results')
          setLoading(false)
        })
    }
  }, [sessionId])

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `moodboard-${sessionId}.json`
    a.click()
  }

  if (loading) return (
    <div style={styles.center}>
      <h2>⏳ Loading results...</h2>
    </div>
  )

  if (error) return (
    <div style={styles.center}>
      <h2>❌ {error}</h2>
      <button onClick={() => navigate('/')} style={styles.backBtn}>Go Back</button>
    </div>
  )

  if (!result) return null

  const emotionColors = {
    joy: '#FFD700',
    frustration: '#FF6B6B',
    neutral: '#A0AEC0',
    anxiety: '#FF9F43',
    confidence: '#48BB78',
    confusion: '#9B59B6'
  }

  const urgencyColors = {
    high: '#FF6B6B',
    medium: '#FF9F43',
    low: '#48BB78'
  }

  return (
    <div style={styles.container}>

      {/* Header */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>📊 Meeting Analysis</h1>
          <p style={styles.summary}>{result.summary}</p>
        </div>
        <button onClick={handleExport} style={styles.exportBtn}>
          ⬇️ Export JSON
        </button>
      </div>

      {/* Speaker Cards */}
      <h2 style={styles.sectionTitle}>👥 Speaker Breakdown</h2>
      <div style={styles.speakerGrid}>
        {result.speakers.map((speaker, index) => {
          const radarData = Object.entries(speaker.emotionBreakdown).map(([emotion, value]) => ({
            emotion,
            value: Math.round(value * 100)
          }))
          return (
            <div key={index} style={styles.speakerCard}>
              <div style={styles.speakerHeader}>
                <h3 style={styles.speakerName}>{speaker.name}</h3>
                <span style={{
                  ...styles.emotionBadge,
                  backgroundColor: emotionColors[speaker.dominantEmotion] || '#A0AEC0'
                }}>
                  {speaker.dominantEmotion}
                </span>
              </div>

              {/* Engagement Score */}
              <div style={styles.engagementRow}>
                <span style={styles.engagementLabel}>Engagement</span>
                <div style={styles.engagementBar}>
                  <div style={{
                    ...styles.engagementFill,
                    width: `${speaker.engagementScore}%`,
                    backgroundColor: speaker.engagementScore > 60 ? '#48BB78' : '#FF6B6B'
                  }} />
                </div>
                <span style={styles.engagementScore}>{speaker.engagementScore}%</span>
              </div>

              {/* Radar Chart */}
              <ResponsiveContainer width="100%" height={180}>
                <RadarChart data={radarData}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="emotion" tick={{ fontSize: 11 }} />
                  <Radar dataKey="value" fill="#6c63ff" fillOpacity={0.4} stroke="#6c63ff" />
                </RadarChart>
              </ResponsiveContainer>

              {/* Key Quotes */}
              <div style={styles.quotesSection}>
                <p style={styles.quotesTitle}>💬 Key Quotes</p>
                {speaker.keyQuotes.map((quote, i) => (
                  <p key={i} style={styles.quote}>"{quote}"</p>
                ))}
              </div>
            </div>
          )
        })}
      </div>

      {/* Emotional Arc */}
      <h2 style={styles.sectionTitle}>📈 Emotional Arc</h2>
      <div style={styles.chartCard}>
        <ResponsiveContainer width="100%" height={250}>
          <AreaChart data={result.emotionalArc}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="segment" />
            <YAxis domain={[0, 100]} />
            <Tooltip
              formatter={(value, name) => [`${value}`, 'Mood Score']}
              labelFormatter={(label) => `Segment: ${label}`}
            />
            <Area
              type="monotone"
              dataKey="score"
              stroke="#6c63ff"
              fill="#6c63ff"
              fillOpacity={0.3}
            />
          </AreaChart>
        </ResponsiveContainer>
        <div style={styles.arcLabels}>
          {result.emotionalArc.map((arc, i) => (
            <div key={i} style={styles.arcLabel}>
              <span style={styles.arcSegment}>{arc.segment}</span>
              <span style={styles.arcMood}>{arc.overallMood}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Decisions & Tensions */}
      <h2 style={styles.sectionTitle}>⚖️ Decisions & Tensions</h2>
      <div style={styles.twoCol}>

        {/* Decisions */}
        <div style={styles.decisionCard}>
          <h3 style={styles.cardTitle}>✅ Decisions Made</h3>
          {result.decisions.length === 0
            ? <p style={styles.emptyText}>No decisions recorded</p>
            : result.decisions.map((decision, i) => (
              <div key={i} style={styles.decisionItem}>
                <span style={styles.bullet}>•</span>
                <span>{decision}</span>
              </div>
            ))
          }
        </div>

        {/* Tensions */}
        <div style={styles.tensionCard}>
          <h3 style={styles.cardTitle}>⚠️ Tensions & Concerns</h3>
          {result.tensions.length === 0
            ? <p style={styles.emptyText}>No tensions recorded</p>
            : result.tensions.map((tension, i) => (
              <div key={i} style={styles.tensionItem}>
                <span style={styles.bullet}>•</span>
                <span>{tension}</span>
              </div>
            ))
          }
        </div>
      </div>

      {/* Follow Ups Kanban */}
      <h2 style={styles.sectionTitle}>📋 Follow-Up Actions</h2>
      <div style={styles.kanban}>
        {['high', 'medium', 'low'].map(urgency => (
          <div key={urgency} style={styles.kanbanCol}>
            <h3 style={{
              ...styles.kanbanTitle,
              color: urgencyColors[urgency]
            }}>
              {urgency === 'high' ? '🔴' : urgency === 'medium' ? '🟡' : '🟢'} {urgency.toUpperCase()}
            </h3>
            {result.followUps
              .filter(f => f.urgency === urgency)
              .map((followUp, i) => (
                <div key={i} style={styles.kanbanCard}>
                  <p style={styles.kanbanTask}>{followUp.task}</p>
                  <p style={styles.kanbanOwner}>👤 {followUp.owner}</p>
                </div>
              ))
            }
            {result.followUps.filter(f => f.urgency === urgency).length === 0 && (
              <p style={styles.emptyText}>No items</p>
            )}
          </div>
        ))}
      </div>

      {/* Back Button */}
      <button onClick={() => navigate('/')} style={styles.backBtn}>
        ← Analyze Another Meeting
      </button>

    </div>
  )
}

const styles = {
  container: { maxWidth: '1000px', margin: '0 auto', padding: '40px 20px' },
  center: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60vh' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '32px', flexWrap: 'wrap', gap: '16px' },
  title: { fontSize: '28px', fontWeight: 'bold', marginBottom: '8px' },
  summary: { color: '#555', maxWidth: '700px', lineHeight: '1.6' },
  exportBtn: { padding: '10px 20px', backgroundColor: '#1a1a2e', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' },
  sectionTitle: { fontSize: '20px', fontWeight: 'bold', margin: '32px 0 16px' },
  speakerGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' },
  speakerCard: { backgroundColor: 'white', borderRadius: '12px', padding: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' },
  speakerHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' },
  speakerName: { fontSize: '18px', fontWeight: 'bold' },
  emotionBadge: { padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold', color: '#333' },
  engagementRow: { display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' },
  engagementLabel: { fontSize: '12px', color: '#666', width: '80px' },
  engagementBar: { flex: 1, height: '8px', backgroundColor: '#eee', borderRadius: '4px', overflow: 'hidden' },
  engagementFill: { height: '100%', borderRadius: '4px', transition: 'width 0.3s' },
  engagementScore: { fontSize: '12px', fontWeight: 'bold', width: '35px' },
  quotesSection: { marginTop: '12px', borderTop: '1px solid #eee', paddingTop: '12px' },
  quotesTitle: { fontSize: '13px', fontWeight: 'bold', color: '#666', marginBottom: '6px' },
  quote: { fontSize: '13px', color: '#555', fontStyle: 'italic', marginBottom: '4px', lineHeight: '1.4' },
  chartCard: { backgroundColor: 'white', borderRadius: '12px', padding: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' },
  arcLabels: { display: 'flex', justifyContent: 'space-around', marginTop: '12px' },
 arcLabel: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' },
  arcSegment: { fontSize: '12px', fontWeight: 'bold' },
  arcMood: { fontSize: '11px', color: '#666' },
  twoCol: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' },
  decisionCard: { backgroundColor: 'white', borderRadius: '12px', padding: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' },
  tensionCard: { backgroundColor: '#fff8f8', borderRadius: '12px', padding: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', border: '1px solid #ffebeb' },
  cardTitle: { fontSize: '16px', fontWeight: 'bold', marginBottom: '12px' },
  decisionItem: { display: 'flex', gap: '8px', marginBottom: '8px', fontSize: '14px', lineHeight: '1.5' },
  tensionItem: { display: 'flex', gap: '8px', marginBottom: '8px', fontSize: '14px', lineHeight: '1.5', color: '#c0392b' },
  bullet: { color: '#6c63ff', fontWeight: 'bold', flexShrink: 0 },
  emptyText: { color: '#aaa', fontSize: '14px', fontStyle: 'italic' },
  kanban: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '32px' },
  kanbanCol: { backgroundColor: 'white', borderRadius: '12px', padding: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' },
  kanbanTitle: { fontSize: '14px', fontWeight: 'bold', marginBottom: '12px', textTransform: 'uppercase' },
  kanbanCard: { backgroundColor: '#f8f9fa', borderRadius: '8px', padding: '12px', marginBottom: '8px' },
  kanbanTask: { fontSize: '14px', marginBottom: '4px', lineHeight: '1.4' },
  kanbanOwner: { fontSize: '12px', color: '#666' },
  backBtn: { padding: '12px 24px', backgroundColor: '#6c63ff', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '14px' }
}

export default Results