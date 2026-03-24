import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

const MEETING_TYPES = ['Team Standup', '1:1', 'Sprint Retrospective', 'Client Call']

function Home() {
  const navigate = useNavigate()
  const [transcript, setTranscript] = useState('')
  const [meetingType, setMeetingType] = useState('')
  const [speakers, setSpeakers] = useState([
    { label: 'Speaker 1', name: '' },
    { label: 'Speaker 2', name: '' }
  ])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSpeakerChange = (index, value) => {
    const updated = [...speakers]
    updated[index].name = value
    setSpeakers(updated)
  }

  const addSpeaker = () => {
    setSpeakers([...speakers, { label: `Speaker ${speakers.length + 1}`, name: '' }])
  }

  const handleSubmit = async () => {
    setError('')

    // Validation
    if (!transcript.trim()) {
      setError('Please paste a meeting transcript.')
      return
    }
    if (!meetingType) {
      setError('Please select a meeting type.')
      return
    }
    const filledSpeakers = speakers.filter(s => s.name.trim() !== '')
    if (filledSpeakers.length < 2) {
      setError('Please enter at least 2 speaker names.')
      return
    }

    // Build speaker labels object
    const speakerLabels = {}
    speakers.forEach(s => {
      if (s.name.trim()) speakerLabels[s.label] = s.name.trim()
    })

    try {
      setLoading(true)
      const response = await axios.post('http://localhost:5000/api/analyze', {
        transcript,
        meetingType,
        speakerLabels
      })
      navigate(`/results/${response.data.sessionId}`, {
        state: { result: response.data.result }
      })
    } catch (err) {
      setError('Analysis failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Analyze Your Meeting</h1>
      <p style={styles.subtitle}>Paste your transcript and get an emotional breakdown powered by AI</p>

      {/* Meeting Type */}
      <div style={styles.section}>
        <label style={styles.label}>Meeting Type</label>
        <div style={styles.typeRow}>
          {MEETING_TYPES.map(type => (
            <button
              key={type}
              onClick={() => setMeetingType(type)}
              style={{
                ...styles.typeBtn,
                backgroundColor: meetingType === type ? '#6c63ff' : '#fff',
                color: meetingType === type ? '#fff' : '#333',
              }}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* Speaker Labels */}
      <div style={styles.section}>
        <label style={styles.label}>Speaker Names</label>
        {speakers.map((speaker, index) => (
          <div key={index} style={styles.speakerRow}>
            <span style={styles.speakerLabel}>{speaker.label}</span>
            <input
              style={styles.input}
              placeholder={`Enter name (e.g. Ananya)`}
              value={speaker.name}
              onChange={e => handleSpeakerChange(index, e.target.value)}
            />
          </div>
        ))}
        <button onClick={addSpeaker} style={styles.addBtn}>+ Add Speaker</button>
      </div>

      {/* Transcript */}
      <div style={styles.section}>
        <label style={styles.label}>Meeting Transcript</label>
        <textarea
          style={styles.textarea}
          placeholder="Paste your meeting transcript here..."
          value={transcript}
          onChange={e => setTranscript(e.target.value)}
        />
      </div>

      {/* Error */}
      {error && <p style={styles.error}>{error}</p>}

      {/* Submit */}
      <button
        onClick={handleSubmit}
        disabled={loading}
        style={{
          ...styles.submitBtn,
          opacity: loading ? 0.7 : 1
        }}
      >
        {loading ? '🔍 Analyzing... please wait...' : '🚀 Analyze Meeting'}
      </button>
    </div>
  )
}

const styles = {
  container: { maxWidth: '800px', margin: '0 auto', padding: '40px 20px' },
  title: { fontSize: '28px', fontWeight: 'bold', marginBottom: '8px' },
  subtitle: { color: '#666', marginBottom: '32px' },
  section: { marginBottom: '24px' },
  label: { display: 'block', fontWeight: 'bold', marginBottom: '8px', fontSize: '15px' },
  typeRow: { display: 'flex', gap: '12px', flexWrap: 'wrap' },
  typeBtn: {
    padding: '8px 16px', borderRadius: '20px', border: '2px solid #6c63ff',
    cursor: 'pointer', fontWeight: '500', fontSize: '14px'
  },
  speakerRow: { display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' },
  speakerLabel: { width: '80px', color: '#666', fontSize: '14px' },
  input: {
    flex: 1, padding: '8px 12px', borderRadius: '8px',
    border: '1px solid #ddd', fontSize: '14px'
  },
  addBtn: {
    background: 'none', border: '1px dashed #6c63ff', color: '#6c63ff',
    padding: '6px 16px', borderRadius: '8px', cursor: 'pointer', marginTop: '4px'
  },
  textarea: {
    width: '100%', height: '200px', padding: '12px',
    borderRadius: '8px', border: '1px solid #ddd',
    fontSize: '14px', resize: 'vertical', fontFamily: 'Arial'
  },
  error: { color: 'red', marginBottom: '12px' },
  submitBtn: {
    width: '100%', padding: '14px', backgroundColor: '#6c63ff',
    color: 'white', border: 'none', borderRadius: '10px',
    fontSize: '16px', fontWeight: 'bold', cursor: 'pointer'
  }
}

export default Home