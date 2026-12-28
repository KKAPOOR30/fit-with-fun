import '../app/App.css'
import './HomeScreen.css'

type HomeScreenProps = {
  onStart: () => void
}

export function HomeScreen({ onStart }: HomeScreenProps) {
  return (
    <main className="app-shell">
      <section className="home-card">
        <p className="eyebrow">Fit With Fun</p>
        <h1>Move to play</h1>
        <p className="lede">
          Short camera games where your body is the controller. The first game
          is a lane runner: step left and right, jump, and duck to dodge
          obstacles.
        </p>
        <ul className="setup-list">
          <li>Use a laptop or phone with a camera.</li>
          <li>Allow camera access when the browser asks.</li>
          <li>Stand far enough back that your full body is in frame.</li>
        </ul>
        <button type="button" className="primary-button" onClick={onStart}>
          Start camera
        </button>
      </section>
    </main>
  )
}
