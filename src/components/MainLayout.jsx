import { deckWidth, deckHeight } from '../state/cockpit-defaults'
import { useState, useEffect } from 'react'
import Widget from './Widget'
import { FlightDeckScale, useLock, useHandles, exportLayout, importLayout } from '../state/layout'
import SegmentDisplay from '../displays/SegmentDisplay'
import SpectrumAnalyzer from '../displays/SpectrumAnalyzer'
import LevelMeter from '../displays/LevelMeter'
import Oscilloscope from '../displays/Oscilloscope'
import GlobeDisplay from '../displays/GlobeDisplay'
import WireDiagram from '../displays/WireDiagram'
import TargetingDisplay from '../displays/TargetingDisplay'
import useAudio from '../hooks/useAudio'

const AMBER = '#D4B844'
const DEEP_RED = '#8B2020'
const WHITE = '#D8D8D8'

function Num({ value, size = 32, color = WHITE, label = '' }) {
  return <SegmentDisplay value={value} size={size} color={color} label={label} />
}
function Title({ children, color = WHITE, size = 24 }) {
  return <div style={{ fontFamily: 'var(--font-mono)', fontSize: `${size}px`, fontWeight: 700, letterSpacing: `${Math.max(4, size * 0.35)}px`, color, textShadow: `0 0 8px ${color}44, 0 0 20px ${color}15`, textTransform: 'uppercase' }}>{children}</div>
}
function Txt({ children, color = WHITE, size = 13, spacing = 2, opacity = 0.7, style = {} }) {
  return <span style={{ fontFamily: 'var(--font-mono)', fontSize: `${size}px`, fontWeight: 700, letterSpacing: `${spacing}px`, color, opacity, textTransform: 'uppercase', textShadow: `0 0 4px ${color}22`, ...style }}>{children}</span>
}

function LiveClock() {
  const [time, setTime] = useState(getTime12())
  useEffect(() => { const i = setInterval(() => setTime(getTime12()), 1000); return () => clearInterval(i) }, [])
  return <Num value={time} size={80} color={WHITE} />
}
function getTime12() { const n = new Date(); let h = n.getHours() % 12; if (h === 0) h = 12; return `${h}:${String(n.getMinutes()).padStart(2, '0')}` }
function LiveSeconds() {
  const [s, setS] = useState(String(new Date().getSeconds()).padStart(2, '0'))
  useEffect(() => { const i = setInterval(() => setS(String(new Date().getSeconds()).padStart(2, '0')), 1000); return () => clearInterval(i) }, [])
  return <Num value={s} size={38} color={WHITE} />
}

const flowNodes = [
  { label: 'CORE', x: 0, y: 12, w: 48, h: 22 },
  { label: 'BUS A', x: 72, y: 4, w: 52, h: 22 },
  { label: 'BUS B', x: 72, y: 38, w: 52, h: 22 },
  { label: 'DRIVE', x: 152, y: 4, w: 52, h: 22 },
  { label: 'RADAR', x: 152, y: 38, w: 52, h: 22 },
  { label: 'HELM', x: 232, y: 20, w: 48, h: 22 },
]
const flowConns = [
  { from: 0, to: 1 }, { from: 0, to: 2 }, { from: 1, to: 3 },
  { from: 2, to: 4 }, { from: 3, to: 5 }, { from: 4, to: 5 },
]

function getDeckScale() {
  return Math.min(window.innerWidth / deckWidth, (window.innerHeight - 40) / deckHeight)
}

export default function MainLayout() {
  const [deckScale, setDeckScale] = useState(getDeckScale)
  useEffect(() => {
    const resize = () => setDeckScale(getDeckScale())
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [])
  const [cpu, setCpu] = useState(42)
  const [mem, setMem] = useState(61)
  const [temp, setTemp] = useState(67)
  const shieldCharge = 84
  const [busVoltage, setBusVoltage] = useState(12.4)
  const [flux, setFlux] = useState(46)
  const [net, setNet] = useState(28)
  const [locked, toggleLock] = useLock()
  const [handlesVisible, toggleHandles] = useHandles()
  const audio = useAudio()

  useEffect(() => {
    const interval = setInterval(() => {
      setCpu(prev => Math.max(5, Math.min(95, prev + (Math.random() - 0.5) * 8)))
      setMem(prev => Math.max(30, Math.min(85, prev + (Math.random() - 0.5) * 3)))
      setTemp(prev => Math.max(55, Math.min(85, prev + (Math.random() - 0.5) * 2)))
      setBusVoltage(prev => Math.max(4, Math.min(19, prev + (Math.random() - 0.5) * 0.4)))
      setFlux(prev => Math.max(25, Math.min(75, prev + (Math.random() - 0.5) * 3)))
      setNet(prev => Math.max(2, Math.min(70, prev + (Math.random() - 0.5) * 12)))
    }, 1200)
    return () => clearInterval(interval)
  }, [])

  const d = new Date()
  const dateStr = `${String(d.getMonth()+1).padStart(2,'0')}.${String(d.getDate()).padStart(2,'0')}`

  return (
    <div style={{ position: 'relative', flex: 1, overflow: 'hidden' }}>

      <div className="deck-tools" role="group" aria-label="Cockpit controls">
        {/* EXPORT LAYOUT */}
        <button type="button" onClick={exportLayout} title="Export Layout" style={{
          opacity: 0.4,
          fontFamily: 'var(--font-mono)', fontSize: '9px', color: '#888', letterSpacing: '1px', userSelect: 'none',
        }}>SAVE</button>

        {/* IMPORT LAYOUT */}
        <button type="button" onClick={() => importLayout()} title="Import Layout" style={{
          opacity: 0.4,
          fontFamily: 'var(--font-mono)', fontSize: '9px', color: '#888', letterSpacing: '1px', userSelect: 'none',
        }}>LOAD</button>

        {/* HANDLES TOGGLE */}
        <button type="button" title="Show widget handles" aria-pressed={handlesVisible} onClick={toggleHandles}>
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" style={{
          opacity: 0.6,
        }}>
          <circle cx="4" cy="4" r="2" fill={handlesVisible ? '#8B2020' : '#666'} />
          <circle cx="12" cy="4" r="2" fill={handlesVisible ? '#8B2020' : '#666'} />
          <circle cx="4" cy="12" r="2" fill={handlesVisible ? '#8B2020' : '#666'} />
          <circle cx="12" cy="12" r="2" fill={handlesVisible ? '#8B2020' : '#666'} />
          <rect x="6" y="7" width="4" height="2" rx="0.5" fill={handlesVisible ? '#8B2020' : '#666'} />
        </svg>
        </button>

        {/* AUDIO TOGGLE */}
        <button type="button" title="Capture audio" aria-pressed={audio.active} onClick={audio.active ? audio.stop : audio.start} style={{

          fontFamily: 'var(--font-mono)', fontSize: '9px', letterSpacing: '2px',
          color: audio.active ? AMBER : `${WHITE}44`,
          textShadow: audio.active ? `0 0 4px ${AMBER}66` : 'none',
          userSelect: 'none',
        }}>
          {audio.active ? `♪ ${audio.bpm || '--'} BPM` : '♪ OFF'}
        </button>

        {/* LOCK TOGGLE */}
        <button type="button" title="Lock layout" aria-pressed={locked} onClick={toggleLock}>
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" style={{

          opacity: 0.6, filter: `drop-shadow(0 0 3px ${locked ? DEEP_RED : AMBER}66)`,
        }}>
          <path d={locked ? 'M5 8V5a4 4 0 0 1 8 0v3' : 'M5 8V5a4 4 0 0 1 8 0'}
            stroke={locked ? DEEP_RED : AMBER} strokeWidth="1.5" fill="none" strokeLinecap="round"
            transform={locked ? '' : 'translate(2,-1)'} />
          <rect x="3" y="8" width="12" height="9" rx="1.5" stroke={locked ? DEEP_RED : AMBER} strokeWidth="1.5" fill="none" />
          <circle cx="9" cy="12" r="1.5" fill={locked ? DEEP_RED : AMBER} />
        </svg>
        </button>
      </div>

      <FlightDeckScale.Provider value={deckScale}>
        <div style={{
          position: 'absolute', left: '50%', top: '50%', width: deckWidth, height: deckHeight,
          overflow: 'hidden', transform: `translate(-50%, -50%) scale(${deckScale})`,
        }}>
          {/* ===== TOP LEFT: Clock ===== */}
          <Widget id="clock" defaultW={300} defaultH={100} color={WHITE}>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '14px' }}>
              <LiveClock />
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', paddingBottom: '6px' }}>
                <LiveSeconds />
                <Num value={dateStr} size={20} color={WHITE} />
              </div>
            </div>
          </Widget>

          {/* ===== TOP CENTER: Combined Spectrum + Oscilloscope ===== */}
          <Widget id="spectrum" defaultW={680} defaultH={90} color={AMBER}>
            <div style={{ position: 'relative', width: '670px', height: '70px' }}>
              <div style={{ position: 'absolute', inset: 0 }}>
                <Oscilloscope width={670} height={70} color="#D0D0D0" frequency={1.2} amplitude={0.65} getWaveformData={audio.getWaveformData} getLastBeatTime={audio.getLastBeatTime} />
              </div>
              <div style={{ position: 'absolute', inset: 0 }}>
                <SpectrumAnalyzer bands={60} width={670} height={70} color={AMBER} speed={1.2} getAudioData={audio.getFrequencyData} />
              </div>
            </div>
          </Widget>

          {/* ===== TOP RIGHT: Peak Level ===== */}
          <Widget id="peaklevel" defaultW={380} defaultH={85} color={WHITE}>
            <Title color={WHITE} size={12}>PEAK LEVEL METER</Title>
            <div style={{ marginTop: '4px' }}>
              <LevelMeter value={cpu/100} width={360} height={14} segments={36} color={WHITE}
                label="L" markers={['-\u221e','-20','-15','-10','-7','-5','-3','-1','0VU']} />
              <div style={{ height: '3px' }} />
              <LevelMeter value={mem/100} width={360} height={14} segments={36} color={WHITE} label="R" />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4px' }}>
              <Txt color={WHITE} size={10} opacity={0.3} spacing={2}>MEMORY</Txt>
              <Txt color={WHITE} size={10} opacity={0.3} spacing={2}>AMS</Txt>
              <span style={{ flex: 1 }} />
              <Txt color={WHITE} size={10} opacity={0.3} spacing={2}>NOISE GATE</Txt>
            </div>
          </Widget>

          {/* ===== LEFT: System Flow ===== */}
          <Widget id="sysflow" defaultW={300} defaultH={100} color={WHITE}>
            <Title color={WHITE} size={12}>SYSTEM FLOW</Title>
            <WireDiagram width={290} height={70} color={WHITE} nodes={flowNodes} connections={flowConns} />
          </Widget>

          {/* ===== RIGHT: Disk I/O ===== */}
          <Widget id="diskio" defaultW={220} defaultH={65} color={WHITE}>
            <Title color={WHITE} size={12}>DATA RECORDER</Title>
            <div style={{ display: 'flex', gap: '6px', marginTop: '4px' }}>
              <div><Txt color={WHITE} size={8} opacity={0.3}>READ</Txt><Num value="128" size={22} color={WHITE} /></div>
              <div><Txt color={WHITE} size={8} opacity={0.3}>WRITE</Txt><Num value="42" size={22} color={WHITE} /></div>
              <div><Txt color={WHITE} size={8} opacity={0.3}>DISK</Txt><Num value="42" size={22} color={WHITE} /></div>
            </div>
          </Widget>

          {/* ===== RIGHT: Avionics ===== */}
          <Widget id="machines" defaultW={380} defaultH={120} color={WHITE}>
            <Title color={WHITE} size={22}>AVIONICS</Title>
            <div style={{ marginTop: '6px', display: 'flex', gap: '24px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <Txt color={AMBER} size={13} spacing={3}>HELM</Txt>
                <Num value={String(Math.round(cpu))} size={28} color={WHITE} label="CPU" />
                <Num value={String(Math.round(mem))} size={28} color={WHITE} label="MEM" />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <Txt color={AMBER} size={13} spacing={3}>COMMS</Txt>
                <Num value="18" size={28} color={WHITE} label="CPU" />
                <Num value="54" size={28} color={WHITE} label="MEM" />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <Txt color={AMBER} size={13} spacing={3}>RADAR</Txt>
                <Num value="12" size={28} color={WHITE} label="GPU" />
                <Num value="8.2" size={28} color={WHITE} label="VRAM" />
              </div>
            </div>
          </Widget>

          {/* ===== CENTER: Targeting ===== */}
          <Widget id="targeting" defaultW={520} defaultH={280} color={DEEP_RED}>
            <TargetingDisplay width={510} height={260} color={DEEP_RED} />
          </Widget>

          {/* ===== LEFT: Flight plan ===== */}
          <Widget id="hitlist" defaultW={280} defaultH={190} color={WHITE}>
            <Title color={WHITE} size={20}>FLIGHT PLAN</Title>
            <div style={{ marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '5px' }}>
              {[
                [1, 'RELAY', 'ALIGN DISH'],
                [1, 'PROBE 03', 'SET BEACON'],
                [2, 'ORBIT', 'PLOT PERIAPSIS'],
                [2, 'LIDAR', 'SWEEP RIM'],
                [2, 'SAMPLE 07', 'COOL CORE'],
                [3, 'DOCK', 'ARM CLAMPS'],
              ].map(([pri, proj, task], i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Txt color={WHITE} size={11} spacing={1} opacity={pri === 1 ? 0.9 : 0.3} style={{ width: '20px', flexShrink: 0 }}>P{pri}</Txt>
                  <Txt color={WHITE} size={11} spacing={1} opacity={pri === 1 ? 0.5 : 0.2} style={{ width: '75px', flexShrink: 0 }}>{proj}</Txt>
                  <Txt color={WHITE} size={12} spacing={1} opacity={pri === 1 ? 0.8 : 0.35}>{task}</Txt>
                </div>
              ))}
            </div>
          </Widget>

          {/* ===== RIGHT: Fleet ===== */}
          <Widget id="fleet" defaultW={380} defaultH={210} color={WHITE}>
            <Title color={WHITE} size={20}>FLEET</Title>
            <div style={{ marginTop: '6px', display: 'flex', flexDirection: 'column', gap: '5px' }}>
              {[
                ['KITE-01','IDLE','2m'],
                ['KITE-02','SURVEY','now'],
                ['KITE-03','IDLE','15m'],
                ['ECHO-04','DOCKED','6h'],
                ['ECHO-05','IDLE','12h'],
                ['RELAY-06','IDLE','3d'],
                ['RELAY-07','IDLE','1d'],
              ].map(([name,status,time]) => {
                const running = status === 'SURVEY'
                const c = running ? DEEP_RED : WHITE
                return (
                  <div key={name} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{
                      width: '5px', height: '5px', borderRadius: '50%', flexShrink: 0,
                      background: running ? DEEP_RED : `${WHITE}33`,
                      boxShadow: running ? `0 0 6px ${DEEP_RED}88` : 'none',
                      animation: running ? 'pulse 1.5s ease-in-out infinite' : 'none',
                    }} />
                    <Txt color={c} size={12} spacing={1} opacity={running ? 0.9 : 0.5} style={{ width: '140px' }}>{name}</Txt>
                    <Txt color={c} size={11} spacing={2} opacity={running ? 0.8 : 0.25} style={{ width: '65px' }}>{status}</Txt>
                    <Txt color={c} size={11} spacing={1} opacity={running ? 0.5 : 0.2}>{time}</Txt>
                  </div>
                )
              })}
            </div>
          </Widget>

          {/* ===== LEFT: Survey ===== */}
          <Widget id="projects" defaultW={280} defaultH={170} color={WHITE}>
            <Title color={WHITE} size={18}>SURVEY</Title>
            <div style={{ marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '7px' }}>
              {[['RIM',0.38,'MAPPING'],['POLAR CAP',0.68,'SOUNDING'],['FAR SIDE',0.52,'SAMPLING'],['BASIN',0.21,'DESCENT'],['LAGRANGE',0.43,'TRANSIT']].map(([name,prog,phase]) => (
                <div key={name} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Txt color={WHITE} size={12} spacing={1}>{name}</Txt>
                  <div style={{ width: '70px', height: '3px', background: `${WHITE}12` }}>
                    <div style={{ width: `${prog*100}%`, height: '100%', background: WHITE, boxShadow: `0 0 3px ${WHITE}44` }} />
                  </div>
                  <Txt color={WHITE} size={9} opacity={0.3} spacing={2}>{phase}</Txt>
                </div>
              ))}
            </div>
          </Widget>

          {/* ===== BOTTOM ROW: All red/white stats in a horizontal strip ===== */}

          <Widget id="syslevels" defaultW={200} defaultH={100} color={WHITE}>
            <Title color={WHITE} size={12}>SYSTEM LEVELS</Title>
            <div style={{ marginTop: '4px' }}>
              <LevelMeter value={cpu/100} width={180} height={10} segments={18} color={WHITE} label="CPU" markers={['0','','50','','100']} />
              <div style={{ height: '2px' }} />
              <LevelMeter value={mem/100} width={180} height={10} segments={18} color={WHITE} label="MEM" />
              <div style={{ height: '2px' }} />
              <LevelMeter value={net/100} width={180} height={10} segments={18} color={WHITE} label="NET" />
              <div style={{ height: '2px' }} />
              <LevelMeter value={temp/100} width={180} height={10} segments={18} color={WHITE} label="TMP" />
            </div>
          </Widget>

          {/* ===== COMBINED RED PANEL (one rotatable unit) ===== */}
          <Widget id="redpanel" defaultW={520} defaultH={160} color={DEEP_RED}>
            <div style={{ display: 'flex', gap: '16px' }}>
              {/* Shield array */}
              <div>
                <div style={{ display: 'flex', gap: '6px', marginBottom: '4px' }}>
                  <Num value={String(Math.round(flux))} size={20} color={DEEP_RED} label="FLUX" />
                  <Num value="36" size={20} color={DEEP_RED} label="GAIN" />
                  <Num value="18.0" size={20} color={DEEP_RED} label="KHZ" />
                </div>
                <Title color={DEEP_RED} size={12}>SHIELD ARRAY</Title>
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px' }}>
                  <Num value={String(shieldCharge)} size={28} color={DEEP_RED} label="CHARGE" />
                  <div>
                    <Txt color={DEEP_RED} size={9} opacity={0.4} spacing={2}>FIELD COILS</Txt>
                    <div style={{ display: 'flex', gap: '4px', marginTop: '2px' }}>
                      <Num value={busVoltage.toFixed(1)} size={16} color={DEEP_RED} label="VOLT" />
                      <Num value={String(Math.round(flux))} size={16} color={DEEP_RED} label="FLUX" />
                      <Num value="36" size={16} color={DEEP_RED} label="GAIN" />
                      <Num value="98.6" size={16} color={DEEP_RED} label="EFF" />
                    </div>
                  </div>
                </div>
              </div>
              {/* Flight and sampling clocks */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <Txt color={DEEP_RED} size={9} opacity={0.4} spacing={2}>FLIGHT TIME</Txt>
                <Num value="14.2" size={22} color={DEEP_RED} label="HRS" />
                <Txt color={DEEP_RED} size={9} opacity={0.4} spacing={2}>SAMPLING RATE</Txt>
                <Num value="256" label="HZ" size={22} color={DEEP_RED} />
              </div>
              {/* Load Average */}
              <div>
                <Txt color={DEEP_RED} size={9} opacity={0.5} spacing={3}>LOAD AVERAGE</Txt>
                <LevelMeter value={cpu/100} width={160} height={7} segments={14} color={DEEP_RED} />
                <div style={{ height: '2px' }} />
                <LevelMeter value={mem/100} width={160} height={7} segments={14} color={DEEP_RED} />
                <div style={{ height: '2px' }} />
                <LevelMeter value={net/100} width={160} height={7} segments={14} color={DEEP_RED} />
                <div style={{ height: '2px' }} />
                <LevelMeter value={temp/100} width={160} height={7} segments={14} color={DEEP_RED} />
              </div>
            </div>
          </Widget>

          {/* ===== RIGHT: EARTH ===== */}
          <Widget id="globe" defaultW={380} defaultH={280} color={DEEP_RED}>
            <div>
              <GlobeDisplay width={370} height={260} globeColor="#C0C0C0" orbitColor="#CC4040" satColor="#CC8830" />
            </div>
          </Widget>
        </div>
      </FlightDeckScale.Provider>
    </div>
  )
}
