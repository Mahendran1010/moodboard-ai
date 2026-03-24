import { Link } from 'react-router-dom'

function Navbar() {
  return (
    <nav style={styles.nav}>
      <Link to="/" style={styles.brand}>🧠 MoodBoard AI</Link>
      <div style={styles.links}>
        <Link to="/" style={styles.link}>New Analysis</Link>
        <Link to="/history" style={styles.link}>History</Link>
      </div>
    </nav>
  )
}

const styles = {
  nav: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '16px 32px',
    backgroundColor: '#1a1a2e',
    color: 'white'
  },
  brand: {
    color: 'white',
    textDecoration: 'none',
    fontSize: '20px',
    fontWeight: 'bold'
  },
  links: {
    display: 'flex',
    gap: '24px'
  },
  link: {
    color: '#a0aec0',
    textDecoration: 'none',
    fontSize: '15px'
  }
}

export default Navbar