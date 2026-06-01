'use client'
import { useState, useMemo, useCallback } from 'react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { t, type Lang } from '@/lib/i18n'

// ── Shared UI ──────────────────────────────────────────────────────────────────
function Inp({ value, onChange, placeholder = '0', min, step, suffix }: {
  value: string; onChange: (v: string) => void
  placeholder?: string; min?: string; step?: string; suffix?: string
}) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 8, overflow: 'hidden' }}>
      <input type="number" value={value} onChange={e => onChange(e.target.value)}
        placeholder={placeholder} min={min} step={step}
        style={{ flex: 1, background: 'transparent', border: 'none', padding: '9px 12px', fontSize: 13, color: 'var(--text1)', outline: 'none' }}/>
      {suffix && <span style={{ padding: '0 10px', fontSize: 12, color: 'var(--text3)', borderLeft: '1px solid var(--border)', whiteSpace: 'nowrap' }}>{suffix}</span>}
    </div>
  )
}

function Sel({ value, onChange, options }: {
  value: string; onChange: (v: string) => void; options: { value: string; label: string }[]
}) {
  return (
    <select value={value} onChange={e => onChange(e.target.value)} style={{
      background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 8,
      padding: '9px 12px', fontSize: 13, color: 'var(--text1)', outline: 'none', width: '100%', cursor: 'pointer',
    }}>
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  )
}

function Lbl({ children }: { children: React.ReactNode }) {
  return <p style={{ fontSize: 11, fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>{children}</p>
}

function Slider({ label, value, onChange, min, max, step, suffix }: {
  label: string; value: number; onChange: (v: number) => void
  min: number; max: number; step: number; suffix?: string
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</span>
        <span style={{ fontSize: 18, fontWeight: 900, color: 'var(--text1)' }}>{suffix === '$' ? `$${value}` : `${value}${suffix ?? ''}`}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value}
        onChange={e => onChange(parseFloat(e.target.value))}
        style={{ width: '100%', accentColor: '#3b82f6', cursor: 'pointer' }}/>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <span style={{ fontSize: 10, color: 'var(--text3)' }}>{suffix === '$' ? `$${min}` : `${min}${suffix ?? ''}`}</span>
        <span style={{ fontSize: 10, color: 'var(--text3)' }}>{suffix === '$' ? `$${max}` : `${max}${suffix ?? ''}`}</span>
      </div>
    </div>
  )
}

const usd = (n: number) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

// ══════════════════════════════════════════════════════════════════════════════
// 1. COMPOUND INTEREST
// ══════════════════════════════════════════════════════════════════════════════
function CompoundCalc({ lang }: { lang: Lang }) {
  const [principal, setPrincipal] = useState('5000')
  const [rate, setRate] = useState('5')
  const [rateType, setRateType] = useState<'annual'|'monthly'|'weekly'|'daily'>('annual')
  const [freqIdx, setFreqIdx] = useState(2)
  const [yrs, setYrs] = useState('5')
  const [mos, setMos] = useState('0')
  const [contrib, setContrib] = useState<'none'|'deposit'|'withdrawal'>('none')
  const [pmtAmt, setPmtAmt] = useState('')
  const [pmtFreq, setPmtFreq] = useState('12')
  const [annInc, setAnnInc] = useState('')
  const [breakdownPeriod, setBreakdownPeriod] = useState<'annual'|'monthly'>('annual')

  const COMP_FREQS = [
    { label: t('freq_daily', lang), n: 365 },
    { label: t('freq_weekly', lang), n: 52 },
    { label: t('freq_monthly', lang), n: 12 },
    { label: t('freq_quarterly', lang), n: 4 },
    { label: t('freq_semiannual', lang), n: 2 },
    { label: t('freq_annual', lang), n: 1 },
  ]

  const result = useMemo(() => {
    const P = parseFloat(principal) || 0
    const rInput = parseFloat(rate) / 100
    if (P <= 0 || rInput <= 0) return null
    let annualRate: number
    if (rateType === 'annual') annualRate = rInput
    else if (rateType === 'monthly') annualRate = (1 + rInput) ** 12 - 1
    else if (rateType === 'weekly') annualRate = (1 + rInput) ** 52 - 1
    else annualRate = (1 + rInput) ** 365 - 1
    const annualRatePct = (annualRate * 100).toFixed(2)
    const n = COMP_FREQS[freqIdx].n
    const rPer = Math.pow(1 + annualRate, 1 / n) - 1
    const totalYears = (parseFloat(yrs) || 0) + (parseFloat(mos) || 0) / 12
    const totalPeriods = totalYears * n
    const pmt = contrib !== 'none' ? (parseFloat(pmtAmt) || 0) * (contrib === 'withdrawal' ? -1 : 1) : 0
    const pmtN = parseInt(pmtFreq)
    const annIncrease = parseFloat(annInc) || 0
    type Row = { label: string; interest: number; accrued: number; balance: number }
    const annualRows: Row[] = [{ label: lang === 'en' ? 'Year 0' : 'Año 0', interest: 0, accrued: 0, balance: P }]
    const monthlyRows: Row[] = [{ label: lang === 'en' ? 'Month 0' : 'Mes 0', interest: 0, accrued: 0, balance: P }]
    let balance = P; let totalInterest = 0; let currentPmt = pmt
    const pmtPerPeriod = pmt / (n / pmtN)
    for (let period = 1; period <= Math.ceil(totalPeriods); period++) {
      const yearNum = Math.floor((period - 1) / n) + 1
      if (period > 1 && (period - 1) % n === 0) { currentPmt = pmt + annIncrease * (yearNum - 1) }
      const interest = balance * rPer
      const pmtThisPeriod = contrib !== 'none' ? pmtPerPeriod : 0
      balance = balance + interest + pmtThisPeriod
      if (balance < 0) balance = 0
      totalInterest += interest
      if (period % n === 0) {
        const y = period / n
        annualRows.push({ label: lang === 'en' ? `Year ${y}` : `Año ${y}`, interest, accrued: totalInterest, balance })
      }
      if (period <= 12 * n) {
        const mLabel = lang === 'en' ? `Month ${period}` : `Mes ${period}`
        monthlyRows.push({ label: mLabel, interest, accrued: totalInterest, balance })
      }
    }
    const finalBalance = balance
    const effectiveRate = annualRate * 100
    const ror = P > 0 ? ((finalBalance - P) / P) * 100 : 0
    const doubleTime = annualRate > 0
      ? `${(Math.log(2) / Math.log(1 + annualRate)).toFixed(1)} ${lang === 'en' ? 'years' : 'años'}`
      : '—'
    return { finalBalance, totalInterest, effectiveRate, ror, doubleTime, annualRatePct, annualRows, monthlyRows, totalYears }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [principal, rate, rateType, freqIdx, yrs, mos, contrib, pmtAmt, pmtFreq, annInc, lang])

  const selectStyle: React.CSSProperties = {
    background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 8,
    padding: '9px 8px', fontSize: 12, color: 'var(--text1)', outline: 'none', cursor: 'pointer',
  }
  const displayRows = breakdownPeriod === 'monthly' ? result?.monthlyRows : result?.annualRows

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: 20, alignItems: 'start' }}>
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 14, padding: '24px', display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div><Lbl>{t('initial_capital', lang)}</Lbl><Inp value={principal} onChange={setPrincipal} placeholder="5000" min="0" suffix="$"/></div>
        <div>
          <Lbl>{t('interest_rate', lang)}</Lbl>
          <div style={{ display: 'flex', gap: 6 }}>
            <div style={{ flex: 1 }}><Inp value={rate} onChange={setRate} placeholder="5" min="0" step="0.01" suffix="%"/></div>
            <select value={rateType} onChange={e => setRateType(e.target.value as typeof rateType)} style={selectStyle}>
              <option value="annual">{t('annual', lang)}</option>
              <option value="monthly">{t('monthly', lang)}</option>
              <option value="weekly">{t('weekly', lang)}</option>
              <option value="daily">{t('daily', lang)}</option>
            </select>
          </div>
          {rateType !== 'annual' && result && (
            <p style={{ fontSize: 10, color: '#f59e0b', marginTop: 5 }}>≈ {result.annualRatePct}% {lang === 'en' ? 'nominal annual' : 'anual nominal'}</p>
          )}
        </div>
        <div>
          <Lbl>{t('comp_freq', lang)}</Lbl>
          <Sel value={String(freqIdx)} onChange={v => setFreqIdx(parseInt(v))}
            options={COMP_FREQS.map((f, i) => ({ value: String(i), label: f.label }))}/>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 88px', gap: 8 }}>
          <div><Lbl>{t('years', lang)}</Lbl><Inp value={yrs} onChange={setYrs} placeholder="5" min="0"/></div>
          <div><Lbl>{t('months', lang)}</Lbl><Inp value={mos} onChange={setMos} placeholder="0" min="0"/></div>
        </div>
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: 14 }}>
          <Lbl>{t('contributions', lang)}</Lbl>
          <div style={{ display: 'flex', gap: 4, marginBottom: 12 }}>
            {(['none','deposit','withdrawal'] as const).map(tp => (
              <button key={tp} onClick={() => setContrib(tp)} style={{
                flex: 1, padding: '7px 0', borderRadius: 7, fontSize: 11, fontWeight: 600, cursor: 'pointer', border: 'none',
                background: contrib === tp ? (tp === 'withdrawal' ? 'rgba(244,63,94,0.8)' : tp === 'deposit' ? 'rgba(16,185,129,0.8)' : '#334155') : 'var(--surface2)',
                color: contrib === tp ? '#fff' : 'var(--text3)',
              }}>
                {tp === 'none' ? t('none', lang) : tp === 'deposit' ? t('deposit', lang) : t('withdrawal', lang)}
              </button>
            ))}
          </div>
          {contrib !== 'none' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <div><Lbl>{t('amount', lang)}</Lbl><Inp value={pmtAmt} onChange={setPmtAmt} placeholder="100" min="0" suffix="$"/></div>
                <div>
                  <Lbl>{t('frequency', lang)}</Lbl>
                  <Sel value={pmtFreq} onChange={setPmtFreq} options={[
                    { value: '12', label: t('monthly', lang) },
                    { value: '4',  label: t('quarterly', lang) },
                    { value: '1',  label: t('yearly', lang) },
                  ]}/>
                </div>
              </div>
              <div>
                <Lbl>{t('annual_increase', lang)}</Lbl>
                <Inp value={annInc} onChange={setAnnInc} placeholder="0" min="0" step="10" suffix="$"/>
                <p style={{ fontSize: 10, color: 'var(--text3)', marginTop: 4 }}>{t('annual_increase_sub', lang)}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {result ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 14, padding: '24px' }}>
            <p style={{ fontSize: 15, fontWeight: 700, color: '#f59e0b', marginBottom: 20 }}>
              {lang === 'en' ? 'Interest calculation' : 'Cálculo de interés'} — {result.totalYears % 1 === 0 ? result.totalYears : result.totalYears.toFixed(1)} {t('years', lang)}
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                  <p style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 6 }}>{t('future_value', lang)}</p>
                  <p style={{ fontSize: 30, fontWeight: 900, color: '#10b981' }}>{usd(result.finalBalance)}</p>
                </div>
                <div>
                  <p style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 6 }}>{t('total_interest', lang)}</p>
                  <p style={{ fontSize: 24, fontWeight: 800, color: '#f59e0b' }}>{usd(result.totalInterest)}</p>
                </div>
                <div>
                  <p style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 6 }}>{t('initial_balance', lang)}</p>
                  <p style={{ fontSize: 20, fontWeight: 700, color: '#60a5fa' }}>{usd(parseFloat(principal) || 0)}</p>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[
                  { label: `${t('dir_rate', lang)} ${rateType === 'annual' ? t('annual',lang) : rateType === 'monthly' ? t('monthly',lang) : rateType === 'weekly' ? t('weekly',lang) : t('daily',lang)} → ${t('dir_effective', lang)}`, value: `${rate}% → ${result.effectiveRate.toFixed(2)}%`, color: '#f59e0b' },
                  { label: t('ror', lang), value: `${result.ror >= 0 ? '+' : ''}${result.ror.toFixed(2)}%`, color: result.ror >= 0 ? '#10b981' : '#f43f5e' },
                  { label: t('double_time', lang), value: result.doubleTime, color: 'var(--text1)' },
                ].map(s => (
                  <div key={s.label} style={{ background: 'var(--surface2)', borderRadius: 10, padding: '12px 14px' }}>
                    <p style={{ fontSize: 10, color: 'var(--text3)', marginBottom: 5 }}>{s.label}</p>
                    <p style={{ fontSize: 16, fontWeight: 800, color: s.color }}>{s.value}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 14, overflow: 'hidden' }}>
            <div style={{ padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <p style={{ fontSize: 14, fontWeight: 700, color: 'var(--text1)' }}>{t('breakdown', lang)} {breakdownPeriod === 'annual' ? t('annual', lang).toLowerCase() : t('monthly', lang).toLowerCase()}</p>
              <div style={{ display: 'flex', gap: 4 }}>
                {(['annual','monthly'] as const).map(p => (
                  <button key={p} onClick={() => setBreakdownPeriod(p)} style={{
                    padding: '5px 14px', borderRadius: 7, fontSize: 11, fontWeight: 600,
                    cursor: 'pointer', border: 'none',
                    background: breakdownPeriod === p ? '#3b82f6' : 'var(--surface2)',
                    color: breakdownPeriod === p ? '#fff' : 'var(--text3)',
                  }}>
                    {p === 'annual' ? t('annual', lang) : t('monthly', lang)}
                  </button>
                ))}
              </div>
            </div>
            <div style={{ overflowX: 'auto', maxHeight: 420, overflowY: 'auto' }}>
              <table style={{ width: '100%', fontSize: 12, borderCollapse: 'collapse' }}>
                <thead style={{ position: 'sticky', top: 0, background: 'var(--surface)', zIndex: 1 }}>
                  <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                    {[breakdownPeriod === 'annual' ? t('year_col', lang) : t('month_col', lang), t('interest_col', lang), t('accrued_col', lang), t('balance_col', lang)].map((h, i) => (
                      <th key={h} style={{ padding: '10px 16px', color: 'var(--text3)', fontWeight: 600, textAlign: i === 0 ? 'left' : 'right', background: i === 2 ? 'rgba(245,158,11,0.06)' : i === 3 ? 'rgba(16,185,129,0.06)' : 'transparent' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {displayRows?.map((row, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                      <td style={{ padding: '9px 16px', color: 'var(--text3)', fontWeight: 600 }}>{row.label}</td>
                      <td style={{ padding: '9px 16px', textAlign: 'right', color: i === 0 ? 'var(--text3)' : '#10b981' }}>{i === 0 ? '—' : usd(row.interest)}</td>
                      <td style={{ padding: '9px 16px', textAlign: 'right', color: '#f59e0b', fontWeight: 700, background: 'rgba(245,158,11,0.03)' }}>{i === 0 ? '—' : usd(row.accrued)}</td>
                      <td style={{ padding: '9px 16px', textAlign: 'right', color: 'var(--text1)', fontWeight: 800, background: 'rgba(16,185,129,0.03)' }}>{usd(row.balance)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 300, color: 'var(--text3)', fontSize: 13 }}>
          {t('enter_values', lang)}
        </div>
      )}
    </div>
  )
}

// ══════════════════════════════════════════════════════════════════════════════
// 2. EQUITY SIMULATOR
// ══════════════════════════════════════════════════════════════════════════════
const LINE_COLORS = ['#3b82f6','#10b981','#f59e0b','#8b5cf6','#ef4444','#06b6d4','#84cc16','#f97316','#ec4899','#6366f1','#14b8a6','#a78bfa','#fb923c','#34d399','#60a5fa','#c084fc','#f472b6','#4ade80','#facc15','#38bdf8']

function computeMaxConsec(wins: boolean[], isWin: boolean): number {
  let max = 0; let cur = 0
  for (const w of wins) { if (w === isWin) { cur++; if (cur > max) max = cur } else cur = 0 }
  return max
}

function EquitySimulator({ lang }: { lang: Lang }) {
  const [startEq, setStartEq] = useState('15000')
  const [winProb, setWinProb] = useState('55')
  const [wlRatio, setWlRatio] = useState('2')
  const [numTrades, setNumTrades] = useState('100')
  const [numLines, setNumLines] = useState('20')
  const [riskPct, setRiskPct] = useState('1')
  const [scale, setScale] = useState<'normal'|'log'>('normal')
  type SimResult = { chartData: Record<string, number>[]; numLines: number; startEq: number; kelly: number; expectation: number; biggestDDpct: number; biggestDDdol: number; avgDD: number; globalMin: number; globalMax: number; avgFinal: number; avgPerfPct: number; returnOnDD: number; maxConsecW: number; maxConsecL: number }
  const [sim, setSim] = useState<SimResult | null>(null)
  const [running, setRunning] = useState(false)

  const liveAnalysis = useMemo(() => {
    const wp = Math.min(Math.max(parseFloat(winProb) / 100 || 0.01, 0.01), 0.99)
    const rr = Math.max(parseFloat(wlRatio) || 0.01, 0.01)
    const kelly = wp - (1 - wp) / rr
    const expectation = wp * rr - (1 - wp)
    const breakevenRR = (1 - wp) / wp
    const breakevenWR = (1 / (1 + rr)) * 100
    const type = expectation > 0.02 ? 'positive' : expectation < -0.02 ? 'negative' : 'neutral'
    return { kelly: parseFloat(kelly.toFixed(3)), expectation: parseFloat(expectation.toFixed(3)), breakevenRR: parseFloat(breakevenRR.toFixed(2)), breakevenWR: parseFloat(breakevenWR.toFixed(1)), type }
  }, [winProb, wlRatio])

  const runSim = useCallback(() => {
    setRunning(true)
    setTimeout(() => {
      const P = Math.max(parseFloat(startEq) || 15000, 1)
      const wp = Math.min(Math.max(parseFloat(winProb) / 100, 0.01), 0.99)
      const rr = Math.max(parseFloat(wlRatio) || 2, 0.01)
      const T = Math.min(Math.max(parseInt(numTrades) || 100, 2), 500)
      const L = Math.min(Math.max(parseInt(numLines) || 20, 1), 50)
      const risk = Math.min(Math.max(parseFloat(riskPct) / 100, 0.001), 0.5)
      const sims: number[][] = []; const allWins: boolean[][] = []; const dds: number[] = []
      let globalMin = P; let globalMax = P; let biggestDDpct = 0; let biggestDDdol = 0
      for (let l = 0; l < L; l++) {
        const eq = [P]; const wins: boolean[] = []; let cur = P
        for (let t2 = 0; t2 < T; t2++) {
          const win = Math.random() < wp; wins.push(win)
          const riskAmt = cur * risk
          cur = win ? cur + riskAmt * rr : Math.max(0.01, cur - riskAmt)
          eq.push(parseFloat(cur.toFixed(2)))
          if (cur < globalMin) globalMin = cur; if (cur > globalMax) globalMax = cur
        }
        sims.push(eq); allWins.push(wins)
        let peak = eq[0]; let pathDDpct = 0; let pathDDdol = 0
        for (const v of eq) {
          if (v > peak) peak = v
          const ddDol = peak - v; const ddPct = peak > 0 ? ddDol / peak : 0
          if (ddPct > pathDDpct) { pathDDpct = ddPct; pathDDdol = ddDol }
        }
        dds.push(pathDDpct)
        if (pathDDpct > biggestDDpct) { biggestDDpct = pathDDpct; biggestDDdol = pathDDdol }
      }
      const chartData: Record<string, number>[] = Array.from({ length: T + 1 }, (_, i) => {
        const pt: Record<string, number> = { t: i }
        sims.forEach((s, si) => { pt[`s${si}`] = s[i] })
        return pt
      })
      const finals = sims.map(s => s[s.length - 1])
      const avgFinal = finals.reduce((a, v) => a + v, 0) / finals.length
      const avgPerfPct = ((avgFinal - P) / P) * 100
      const returnOnDD = biggestDDdol > 0 ? (avgFinal - P) / biggestDDdol : 0
      setSim({ chartData, numLines: L, startEq: P, kelly: parseFloat((wp - (1 - wp) / rr).toFixed(3)), expectation: parseFloat((wp * rr - (1 - wp)).toFixed(3)), biggestDDpct: parseFloat((biggestDDpct * 100).toFixed(2)), biggestDDdol: parseFloat(biggestDDdol.toFixed(2)), avgDD: parseFloat((dds.reduce((a, d) => a + d, 0) / dds.length * 100).toFixed(2)), globalMin: parseFloat(globalMin.toFixed(2)), globalMax: parseFloat(globalMax.toFixed(2)), avgFinal: parseFloat(avgFinal.toFixed(2)), avgPerfPct: parseFloat(avgPerfPct.toFixed(2)), returnOnDD: parseFloat(returnOnDD.toFixed(2)), maxConsecW: Math.max(...allWins.map(w => computeMaxConsec(w, true))), maxConsecL: Math.max(...allWins.map(w => computeMaxConsec(w, false))) })
      setRunning(false)
    }, 50)
  }, [startEq, winProb, wlRatio, numTrades, numLines, riskPct])

  const systemLabel = liveAnalysis.type === 'positive' ? (lang === 'en' ? '✅ Edge system' : '✅ Sistema con ventaja') : liveAnalysis.type === 'negative' ? (lang === 'en' ? '❌ No edge' : '❌ Sin ventaja') : (lang === 'en' ? '⚠️ Neutral system' : '⚠️ Sistema neutral')

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: 20, alignItems: 'start' }}>
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 14, padding: '24px', display: 'flex', flexDirection: 'column', gap: 14 }}>
        <p style={{ fontSize: 11, color: 'var(--text3)', lineHeight: 1.6 }}>{lang === 'en' ? 'Simulate multiple equity curves with trading parameters to visualize possible scenarios.' : 'Simula múltiples curvas de capital con parámetros de trading.'}</p>
        <div><Lbl>{t('initial_capital', lang)}</Lbl><Inp value={startEq} onChange={setStartEq} placeholder="15000" suffix="$"/></div>
        <div><Lbl>{t('win_rate', lang)}</Lbl><Inp value={winProb} onChange={setWinProb} placeholder="55" suffix="%"/></div>
        <div>
          <Lbl>{t('avg_rr', lang)}</Lbl>
          <Inp value={wlRatio} onChange={setWlRatio} placeholder="2" step="0.1" suffix="R"/>
        </div>
        <div><Lbl>{lang === 'en' ? 'Number of trades' : 'Número de trades'}</Lbl><Inp value={numTrades} onChange={setNumTrades} placeholder="100"/></div>
        <div><Lbl>{t('simulations', lang)}</Lbl><Inp value={numLines} onChange={setNumLines} placeholder="20"/></div>
        <div><Lbl>{lang === 'en' ? 'Risk per trade' : 'Riesgo por trade'}</Lbl><Inp value={riskPct} onChange={setRiskPct} placeholder="1" step="0.1" suffix="%"/></div>
        <div>
          <Lbl>{lang === 'en' ? 'Scale' : 'Escala'}</Lbl>
          <div style={{ display: 'flex', gap: 6 }}>
            {(['normal','log'] as const).map(s => (
              <button key={s} onClick={() => setScale(s)} style={{ flex: 1, padding: '8px 0', borderRadius: 7, fontSize: 12, fontWeight: 600, cursor: 'pointer', border: 'none', background: scale === s ? '#3b82f6' : 'var(--surface2)', color: scale === s ? '#fff' : 'var(--text3)' }}>
                {s === 'normal' ? 'Normal' : lang === 'en' ? 'Logarithmic' : 'Logarítmica'}
              </button>
            ))}
          </div>
        </div>
        <div style={{ borderRadius: 10, overflow: 'hidden', border: `1px solid ${liveAnalysis.type === 'positive' ? 'rgba(16,185,129,0.35)' : liveAnalysis.type === 'negative' ? 'rgba(244,63,94,0.35)' : 'rgba(245,158,11,0.35)'}`, background: liveAnalysis.type === 'positive' ? 'rgba(16,185,129,0.07)' : liveAnalysis.type === 'negative' ? 'rgba(244,63,94,0.07)' : 'rgba(245,158,11,0.07)' }}>
          <div style={{ padding: '10px 12px', borderBottom: `1px solid ${liveAnalysis.type === 'positive' ? 'rgba(16,185,129,0.2)' : liveAnalysis.type === 'negative' ? 'rgba(244,63,94,0.2)' : 'rgba(245,158,11,0.2)'}` }}>
            <p style={{ fontSize: 12, fontWeight: 700, color: liveAnalysis.type === 'positive' ? '#10b981' : liveAnalysis.type === 'negative' ? '#f43f5e' : '#f59e0b' }}>{systemLabel}</p>
          </div>
          <div style={{ padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: 6 }}>
            {[
              { label: t('expectation', lang), value: `${liveAnalysis.expectation >= 0 ? '+' : ''}${liveAnalysis.expectation.toFixed(3)} R`, color: liveAnalysis.expectation > 0 ? '#10b981' : liveAnalysis.expectation < 0 ? '#f43f5e' : '#f59e0b' },
              { label: t('kelly', lang), value: `${(liveAnalysis.kelly * 100).toFixed(1)}%`, color: liveAnalysis.kelly > 0 ? '#60a5fa' : '#f43f5e' },
              { label: t('breakeven_rr', lang), value: `${liveAnalysis.breakevenRR.toFixed(2)}:1`, color: 'var(--text2)' },
              { label: t('breakeven_wr', lang), value: `${liveAnalysis.breakevenWR.toFixed(1)}%`, color: 'var(--text2)' },
            ].map(r => (
              <div key={r.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 10, color: 'var(--text3)' }}>{r.label}</span>
                <span style={{ fontSize: 12, fontWeight: 800, color: r.color }}>{r.value}</span>
              </div>
            ))}
          </div>
        </div>
        <button onClick={runSim} disabled={running} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '12px 0', borderRadius: 10, border: 'none', cursor: running ? 'not-allowed' : 'pointer', background: running ? 'rgba(37,99,235,0.4)' : 'linear-gradient(135deg,#2563eb,#4f46e5)', color: '#fff', fontSize: 13, fontWeight: 700, boxShadow: running ? 'none' : '0 4px 16px rgba(37,99,235,0.35)' }}>
          {running ? (
            <><div style={{ width: 14, height: 14, border: '2px solid rgba(255,255,255,0.4)', borderTop: '2px solid #fff', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }}/> {t('running', lang)}</>
          ) : t('run_sim', lang)}
        </button>
      </div>

      {sim ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 14, padding: '24px' }}>
            <p style={{ fontSize: 14, fontWeight: 700, color: 'var(--text1)', marginBottom: 16 }}>
              {lang === 'en' ? 'Equity curves' : 'Curvas de capital'} — {sim.numLines} {lang === 'en' ? 'simulations' : 'simulaciones'}
            </p>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={sim.chartData} margin={{ top: 5, right: 16, left: 0, bottom: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"/>
                <XAxis dataKey="t" tick={{ fill: '#334155', fontSize: 10 }} axisLine={false} tickLine={false} label={{ value: '# trade', position: 'insideBottom', offset: -10, fill: '#64748b', fontSize: 10 }}/>
                <YAxis tick={{ fill: '#334155', fontSize: 10 }} axisLine={false} tickLine={false} width={70} scale={scale === 'log' ? 'log' : 'linear'} domain={scale === 'log' ? [1, 'auto'] : ['auto', 'auto']} tickFormatter={v => v >= 1000 ? `$${(v / 1000).toFixed(0)}k` : `$${v}`}/>
                <Tooltip formatter={(v) => [`$${Number(v).toLocaleString()}`, '']} labelFormatter={v => `Trade ${v}`} contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 11 }}/>
                {Array.from({ length: sim.numLines }, (_, i) => (
                  <Line key={i} dataKey={`s${i}`} stroke={LINE_COLORS[i % LINE_COLORS.length]} strokeWidth={1.5} dot={false} strokeOpacity={0.72} isAnimationActive={false}/>
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 14, padding: '20px 24px' }}>
            <p style={{ fontSize: 14, fontWeight: 700, color: 'var(--text1)', marginBottom: 14 }}>{lang === 'en' ? 'Statistics' : 'Estadísticas'}</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0, borderRadius: 10, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.06)' }}>
              {[
                { label: 'Kelly', value: sim.kelly.toFixed(2), color: sim.kelly > 0 ? '#10b981' : sim.kelly < 0 ? '#f43f5e' : '#f59e0b' },
                { label: lang === 'en' ? 'Expectation' : 'Expectación', value: `${sim.expectation >= 0 ? '+' : ''}${sim.expectation.toFixed(2)}`, color: sim.expectation > 0 ? '#10b981' : sim.expectation < 0 ? '#f43f5e' : '#f59e0b' },
                { label: t('max_dd', lang), value: `${sim.biggestDDpct.toFixed(2)}%  (${usd(sim.biggestDDdol)})`, color: sim.biggestDDpct > 30 ? '#f43f5e' : sim.biggestDDpct > 15 ? '#f59e0b' : '#10b981' },
                { label: t('avg_dd', lang), value: `${sim.avgDD.toFixed(2)}%`, color: sim.avgDD > 20 ? '#f59e0b' : '#10b981' },
                { label: t('min_equity', lang), value: usd(sim.globalMin), color: sim.globalMin < sim.startEq ? '#f43f5e' : '#10b981' },
                { label: t('max_equity', lang), value: usd(sim.globalMax), color: '#10b981' },
                { label: t('avg_return', lang), value: `${sim.avgPerfPct >= 0 ? '+' : ''}${sim.avgPerfPct.toFixed(2)}%  (${usd(sim.avgFinal - sim.startEq)})`, color: sim.avgPerfPct >= 0 ? '#10b981' : '#f43f5e' },
                { label: t('romad', lang), value: sim.returnOnDD.toFixed(2), color: sim.returnOnDD >= 1 ? '#10b981' : sim.returnOnDD >= 0 ? '#f59e0b' : '#f43f5e' },
                { label: t('max_win_streak', lang), value: String(sim.maxConsecW), color: '#10b981' },
                { label: t('max_loss_streak', lang), value: String(sim.maxConsecL), color: '#f43f5e' },
              ].map((s, i) => (
                <div key={s.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '11px 16px', background: i % 2 === 0 ? 'rgba(255,255,255,0.02)' : 'transparent', borderBottom: i < 9 ? '1px solid rgba(255,255,255,0.04)' : 'none' }}>
                  <span style={{ fontSize: 12, color: 'var(--text3)' }}>{s.label}</span>
                  <span style={{ fontSize: 13, fontWeight: 800, color: s.color }}>{s.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: 400, gap: 16, color: 'var(--text3)' }}>
          <div style={{ fontSize: 56, opacity: 0.25 }}>📈</div>
          <p style={{ fontSize: 14 }}>{lang === 'en' ? 'Configure parameters and run the simulation' : 'Configura los parámetros e inicia la simulación'}</p>
        </div>
      )}
    </div>
  )
}

// ══════════════════════════════════════════════════════════════════════════════
// 3. PARTIAL CLOSES
// ══════════════════════════════════════════════════════════════════════════════
const PCT_ROWS = [10, 20, 25, 30, 40, 50, 60, 70, 75, 80, 90, 100]

function ParcialCalc({ lang }: { lang: Lang }) {
  const [risk, setRisk] = useState(100)
  const [rrPartial, setRrPartial] = useState(2)
  const [rrRunner, setRrRunner] = useState(4)
  const [myPct, setMyPct] = useState(50)

  const closeAll = risk * rrPartial
  const rows = PCT_ROWS.map(pct => {
    const ganAsegurada = risk * rrPartial * (pct / 100)
    const ganRunner = pct < 100 ? risk * rrRunner * ((100 - pct) / 100) : 0
    const total = ganAsegurada + ganRunner
    const diferencia = total - closeAll
    return { pct, corre: 100 - pct, ganAsegurada, ganRunner, diferencia, total }
  })
  const chosen = rows.find(r => r.pct === myPct) ?? rows[Math.floor(rows.length / 2)]
  const vsCloseAll = chosen.total - closeAll

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: 20, alignItems: 'start' }}>
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 14, padding: 24, display: 'flex', flexDirection: 'column', gap: 22 }}>
        <div>
          <p style={{ fontSize: 13, fontWeight: 700, color: 'var(--text1)', marginBottom: 4 }}>{lang === 'en' ? 'How much to close at TP1?' : '¿Cuánto cerrar en TP1?'}</p>
          <p style={{ fontSize: 11, color: 'var(--text3)', lineHeight: 1.6 }}>{lang === 'en' ? 'Adjust parameters to see how much you\'d earn closing different percentages at the first target.' : 'Ajusta los parámetros para ver cuánto ganarías cerrando distintos porcentajes.'}</p>
        </div>
        <Slider label={lang === 'en' ? 'Risk' : 'Riesgo'} value={risk} onChange={setRisk} min={10} max={1000} step={10} suffix="$"/>
        <Slider label={lang === 'en' ? 'Partial RR (TP1)' : 'RR parcial (TP1)'} value={rrPartial} onChange={setRrPartial} min={0.5} max={20} step={0.5} suffix="R"/>
        <Slider label={lang === 'en' ? 'Runner RR (TP2)' : 'RR runner (TP2)'} value={rrRunner} onChange={setRrRunner} min={0.5} max={30} step={0.5} suffix="R"/>
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: 18 }}>
          <p style={{ fontSize: 11, fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 10 }}>{lang === 'en' ? 'My choice' : 'Mi elección'}</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {PCT_ROWS.map(p => (
              <button key={p} onClick={() => setMyPct(p)} style={{ padding: '6px 12px', borderRadius: 8, fontSize: 12, fontWeight: 700, cursor: 'pointer', border: 'none', background: myPct === p ? 'linear-gradient(135deg,#2563eb,#4f46e5)' : 'var(--surface2)', color: myPct === p ? '#fff' : 'var(--text3)', boxShadow: myPct === p ? '0 4px 12px rgba(37,99,235,0.4)' : 'none', transition: 'all .15s' }}>{p}%</button>
            ))}
          </div>
        </div>
        <div style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.25)', borderRadius: 10, padding: '12px 14px' }}>
          <p style={{ fontSize: 10, color: '#f59e0b', fontWeight: 600, marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{lang === 'en' ? `Close ALL at 1:${rrPartial}R` : `Cerrar TODO en 1:${rrPartial}R`}</p>
          <p style={{ fontSize: 22, fontWeight: 900, color: '#f59e0b' }}>{usd(closeAll)}</p>
          <p style={{ fontSize: 10, color: 'var(--text3)', marginTop: 2 }}>{lang === 'en' ? 'guaranteed closing 100% at TP1' : 'garantizados al cerrar el 100% en TP1'}</p>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 14, overflow: 'hidden' }}>
          <div style={{ padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
            <p style={{ fontSize: 14, fontWeight: 700, color: 'var(--text1)' }}>{lang === 'en' ? 'Partial close comparison' : 'Comparativa de parciales'}</p>
            <p style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2 }}>{lang === 'en' ? `Difference vs. closing all at TP1 (${usd(closeAll)})` : `Diferencia vs. cerrar todo en TP1 (${usd(closeAll)})`}</p>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', fontSize: 12, borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)', background: 'var(--surface2)' }}>
                  {[lang === 'en' ? '% Close' : '% Cierras', lang === 'en' ? '% Runner' : '% Corre', lang === 'en' ? 'Secured gain' : 'Gan. asegurada', lang === 'en' ? 'Runner gain' : 'Gan. runner', 'Total', lang === 'en' ? 'vs Close all' : 'vs Cerrar todo'].map((h, i) => (
                    <th key={h} style={{ padding: '10px 14px', color: 'var(--text3)', fontWeight: 600, textAlign: i === 0 || i === 1 ? 'center' : 'right', fontSize: 11 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, i) => {
                  const isChosen = row.pct === myPct
                  return (
                    <tr key={row.pct} onClick={() => setMyPct(row.pct)} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', background: isChosen ? 'linear-gradient(90deg,rgba(37,99,235,0.18),rgba(79,70,229,0.10))' : i % 2 === 0 ? 'rgba(255,255,255,0.015)' : 'transparent', cursor: 'pointer', outline: isChosen ? '1px solid rgba(59,130,246,0.4)' : 'none', outlineOffset: -1 }}>
                      <td style={{ padding: '11px 14px', textAlign: 'center' }}><span style={{ display: 'inline-block', padding: '3px 10px', borderRadius: 6, fontWeight: 800, fontSize: 13, background: isChosen ? 'rgba(59,130,246,0.25)' : 'var(--surface2)', color: isChosen ? '#93c5fd' : 'var(--text1)' }}>{row.pct}%</span></td>
                      <td style={{ padding: '11px 14px', textAlign: 'center', color: 'var(--text3)', fontWeight: 600 }}>{row.corre}%</td>
                      <td style={{ padding: '11px 14px', textAlign: 'right', color: '#10b981', fontWeight: 700 }}>{usd(row.ganAsegurada)}</td>
                      <td style={{ padding: '11px 14px', textAlign: 'right', color: row.ganRunner > 0 ? '#60a5fa' : 'var(--text3)', fontWeight: 700 }}>{row.ganRunner > 0 ? usd(row.ganRunner) : '—'}</td>
                      <td style={{ padding: '11px 14px', textAlign: 'right', color: 'var(--text1)', fontWeight: 900, fontSize: 13 }}>{usd(row.total)}</td>
                      <td style={{ padding: '11px 14px', textAlign: 'right', fontWeight: 800 }}><span style={{ color: row.diferencia > 0 ? '#10b981' : row.diferencia < 0 ? '#f43f5e' : '#f59e0b' }}>{row.diferencia > 0 ? '+' : ''}{usd(row.diferencia)}</span></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div style={{ background: 'var(--surface)', border: `1px solid ${vsCloseAll > 0 ? 'rgba(16,185,129,0.35)' : vsCloseAll < 0 ? 'rgba(244,63,94,0.35)' : 'rgba(245,158,11,0.35)'}`, borderRadius: 14, padding: 24 }}>
          <p style={{ fontSize: 13, fontWeight: 700, color: 'var(--text2)', marginBottom: 14 }}>
            {lang === 'en' ? 'Summary' : 'Resumen'} — {lang === 'en' ? 'closing' : 'cerrando'} <span style={{ color: '#93c5fd' }}>{myPct}%</span> {lang === 'en' ? 'at TP1, running' : 'en TP1 y dejando correr'} <span style={{ color: '#60a5fa' }}>{100 - myPct}%</span>
          </p>
          {(() => {
            const pctVsAll    = closeAll > 0 ? (vsCloseAll / closeAll) * 100 : 0
            const pctLocked   = closeAll > 0 ? (chosen.ganAsegurada / closeAll) * 100 : 0
            const costIfMiss  = closeAll - chosen.ganAsegurada
            const breakEvenPct = chosen.ganRunner > 0 ? (costIfMiss / chosen.ganRunner) * 100 : 0
            const pctRunnerOfTotal = chosen.total > 0 ? (chosen.ganRunner / chosen.total) * 100 : 0

            return (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 16 }}>
                  {[
                    { label: lang === 'en' ? `Total if ${myPct}% closed + runner hits` : `Total si cierras ${myPct}% + runner llega`, value: usd(chosen.total), color: '#10b981', big: true },
                    { label: lang === 'en' ? 'If you closed ALL at TP1' : 'Si cerraras TODO en TP1', value: usd(closeAll), color: '#f59e0b', big: false },
                    { label: lang === 'en' ? (vsCloseAll > 0 ? `✅ +${pctVsAll.toFixed(1)}% more by running` : vsCloseAll < 0 ? `⚠️ Closing all gives ${Math.abs(pctVsAll).toFixed(1)}% more` : '— No difference') : (vsCloseAll > 0 ? `✅ Ganas ${pctVsAll.toFixed(1)}% más dejando correr` : vsCloseAll < 0 ? `⚠️ Cerrar todo da ${Math.abs(pctVsAll).toFixed(1)}% más` : '— Sin diferencia'), value: (vsCloseAll > 0 ? '+' : '') + usd(vsCloseAll), color: vsCloseAll > 0 ? '#10b981' : vsCloseAll < 0 ? '#f43f5e' : '#f59e0b', big: false },
                  ].map(s => (
                    <div key={s.label} style={{ background: 'var(--surface2)', borderRadius: 10, padding: '14px 16px' }}>
                      <p style={{ fontSize: 10, color: 'var(--text3)', marginBottom: 6, lineHeight: 1.4 }}>{s.label}</p>
                      <p style={{ fontSize: s.big ? 26 : 20, fontWeight: 900, color: s.color }}>{s.value}</p>
                    </div>
                  ))}
                </div>

                {myPct < 100 && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 }}>
                    <div style={{ background: 'rgba(16,185,129,0.07)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 10, padding: '12px 14px' }}>
                      <p style={{ fontSize: 10, color: '#6ee7b7', fontWeight: 600, marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        {lang === 'en' ? `🔒 Secured gain (runner fails)` : `🔒 Ganancia asegurada (runner no llega)`}
                      </p>
                      <p style={{ fontSize: 20, fontWeight: 900, color: '#10b981' }}>{usd(chosen.ganAsegurada)}</p>
                      <p style={{ fontSize: 11, color: 'var(--text3)', marginTop: 4 }}>
                        {lang === 'en'
                          ? `${pctLocked.toFixed(0)}% of closing all — you give up ${usd(costIfMiss)} if price reverses before 1:${rrRunner}R`
                          : `${pctLocked.toFixed(0)}% de lo que cerrar todo te daría — sacrificas ${usd(costIfMiss)} si el precio se da vuelta antes de 1:${rrRunner}R`}
                      </p>
                    </div>
                    <div style={{ background: 'rgba(99,102,241,0.07)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: 10, padding: '12px 14px' }}>
                      <p style={{ fontSize: 10, color: '#a78bfa', fontWeight: 600, marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        {lang === 'en' ? `📊 Runner break-even` : `📊 Break-even del runner`}
                      </p>
                      <p style={{ fontSize: 20, fontWeight: 900, color: '#818cf8' }}>{breakEvenPct.toFixed(0)}% {lang === 'en' ? 'of the time' : 'de las veces'}</p>
                      <p style={{ fontSize: 11, color: 'var(--text3)', marginTop: 4 }}>
                        {lang === 'en'
                          ? `Runner must hit 1:${rrRunner}R at least that % to beat closing all — ${pctRunnerOfTotal.toFixed(0)}% of total comes from runner`
                          : `El runner tiene que llegar a 1:${rrRunner}R al menos ese % para que valga más que cerrar todo — ${pctRunnerOfTotal.toFixed(0)}% del total viene del runner`}
                      </p>
                    </div>
                  </div>
                )}

                <div style={{ padding: '14px 16px', background: 'rgba(255,255,255,0.03)', borderRadius: 10, border: '1px solid rgba(255,255,255,0.06)' }}>
                  {vsCloseAll > 0 ? (
                    <p style={{ fontSize: 12, color: 'var(--text2)', lineHeight: 1.75, margin: 0 }}>
                      {lang === 'en' ? (
                        <>
                          If the runner hits 1:{rrRunner}R you would earn{' '}
                          <strong style={{ color: '#10b981' }}>{usd(vsCloseAll)} more (+{pctVsAll.toFixed(1)}%)</strong> than closing all at TP1.
                          You already have <strong style={{ color: '#6ee7b7' }}>{usd(chosen.ganAsegurada)}</strong> secured ({pctLocked.toFixed(0)}% of TP1 full close).
                          If price reverses before 1:{rrRunner}R, you only miss{' '}
                          <strong style={{ color: '#f87171' }}>{usd(costIfMiss)}</strong> — not a loss, just reduced gain.{' '}
                          <strong style={{ color: '#a78bfa' }}>The runner must hit at least {breakEvenPct.toFixed(0)}% of the time</strong>{' '}
                          for this strategy to outperform full close on average. If your history shows price travels past 1:{rrPartial}R that often, letting it run has mathematical edge.
                        </>
                      ) : (
                        <>
                          Si el runner llega a 1:{rrRunner}R ganarías{' '}
                          <strong style={{ color: '#10b981' }}>{usd(vsCloseAll)} más (+{pctVsAll.toFixed(1)}%)</strong> que cerrando todo en TP1.
                          De entrada ya tienes asegurados <strong style={{ color: '#6ee7b7' }}>{usd(chosen.ganAsegurada)}</strong> ({pctLocked.toFixed(0)}% de TP1 completo).
                          Si el precio revierte antes de 1:{rrRunner}R, solo dejarás de ganar{' '}
                          <strong style={{ color: '#f87171' }}>{usd(costIfMiss)}</strong> respecto a haber cerrado todo — no es una pérdida, sino ganancia reducida.{' '}
                          <strong style={{ color: '#a78bfa' }}>El runner debe llegar al menos el {breakEvenPct.toFixed(0)}% de las veces</strong>{' '}
                          para que esta estrategia supere en promedio al cierre total. Si en tu historial el precio viaja más allá de 1:{rrPartial}R con esa frecuencia, dejar correr tiene ventaja matemática.
                        </>
                      )}
                    </p>
                  ) : vsCloseAll < 0 ? (
                    <p style={{ fontSize: 12, color: 'var(--text2)', lineHeight: 1.75, margin: 0 }}>
                      {lang === 'en' ? (
                        <>
                          With these parameters, closing all at TP1 generates{' '}
                          <strong style={{ color: '#f59e0b' }}>{usd(Math.abs(vsCloseAll))} more ({Math.abs(pctVsAll).toFixed(1)}%)</strong>{' '}
                          than partial closes. The gap between TP1 (1:{rrPartial}R) and TP2 (1:{rrRunner}R) is too small to compensate for the risk:
                          you would only secure <strong style={{ color: '#f87171' }}>{usd(chosen.ganAsegurada)}</strong> ({pctLocked.toFixed(0)}% of closing all) if the runner fails,
                          sacrificing <strong style={{ color: '#f87171' }}>{usd(costIfMiss)}</strong>.{' '}
                          To make it worthwhile, increase the runner RR (currently 1:{rrRunner}R) or lower the % you close at TP1.
                        </>
                      ) : (
                        <>
                          Con estos parámetros, cerrar todo en TP1 genera{' '}
                          <strong style={{ color: '#f59e0b' }}>{usd(Math.abs(vsCloseAll))} más ({Math.abs(pctVsAll).toFixed(1)}%)</strong>{' '}
                          que hacer parciales. La diferencia entre TP1 (1:{rrPartial}R) y TP2 (1:{rrRunner}R) es demasiado pequeña para compensar el riesgo:
                          asegurarías solo <strong style={{ color: '#f87171' }}>{usd(chosen.ganAsegurada)}</strong> ({pctLocked.toFixed(0)}% de lo que te daría cerrar todo) si el runner falla,
                          sacrificando <strong style={{ color: '#f87171' }}>{usd(costIfMiss)}</strong>.{' '}
                          Para que valga la pena, sube el RR del runner (actualmente 1:{rrRunner}R) o baja el porcentaje que cierras en TP1.
                        </>
                      )}
                    </p>
                  ) : (
                    <p style={{ fontSize: 12, color: 'var(--text2)', lineHeight: 1.75, margin: 0 }}>
                      {lang === 'en'
                        ? `With this percentage the expected result is identical to closing all. Adjust the % or runner RR to tip the balance.`
                        : `Con este porcentaje el resultado esperado es idéntico a cerrar todo. Ajusta el % o el RR del runner para inclinarte hacia un lado u otro.`}
                    </p>
                  )}
                </div>
              </>
            )
          })()}
        </div>
      </div>
    </div>
  )
}

// ══════════════════════════════════════════════════════════════════════════════
// 4. PROYECCION
// ══════════════════════════════════════════════════════════════════════════════
function ProyeccionCalc({ lang }: { lang: Lang }) {
  const [riesgo, setRiesgo] = useState(100)
  const [winRate, setWinRate] = useState(55)
  const [rr, setRr] = useState(2)
  const [tradesXSemana, setTradesXSemana] = useState(5)
  const [semanasXAnio, setSemanasXAnio] = useState(48)

  const wr = winRate / 100
  const expR = wr * rr - (1 - wr)
  const expDolar = expR * riesgo
  const xSemana = expDolar * tradesXSemana
  const xMes = xSemana * (semanasXAnio / 12)
  const xAnio = xSemana * semanasXAnio
  const winsXSemana = tradesXSemana * wr
  const lossesXSemana = tradesXSemana * (1 - wr)
  const brutoBruto = winsXSemana * riesgo * rr
  const brutoLoss = lossesXSemana * riesgo
  const meses = Array.from({ length: 12 }, (_, i) => {
    const m = i + 1
    const trades = Math.round(tradesXSemana * (semanasXAnio / 12))
    const ganancias = Math.round(trades * wr) * riesgo * rr
    const perdidas = Math.round(trades * (1 - wr)) * riesgo
    const neto = ganancias - perdidas
    return { m, trades, ganancias, perdidas, neto, acumulado: xMes * m }
  })
  const isPositive = expR > 0

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: 20, alignItems: 'start' }}>
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 14, padding: 24, display: 'flex', flexDirection: 'column', gap: 22 }}>
        <div>
          <p style={{ fontSize: 13, fontWeight: 700, color: 'var(--text1)', marginBottom: 4 }}>{lang === 'en' ? 'Your system parameters' : 'Parámetros de tu sistema'}</p>
          <p style={{ fontSize: 11, color: 'var(--text3)', lineHeight: 1.6 }}>{lang === 'en' ? 'Enter your real stats to project how much you can earn.' : 'Ingresa tus estadísticas reales para proyectar cuánto puedes ganar.'}</p>
        </div>
        <Slider label={lang === 'en' ? 'Risk per trade' : 'Riesgo por trade'} value={riesgo} onChange={setRiesgo} min={10} max={2000} step={10} suffix="$"/>
        <Slider label="Win Rate" value={winRate} onChange={setWinRate} min={1} max={99} step={1} suffix="%"/>
        <Slider label="Risk/Reward (RR)" value={rr} onChange={setRr} min={0.5} max={20} step={0.5} suffix="R"/>
        <Slider label={lang === 'en' ? 'Trades per week' : 'Trades por semana'} value={tradesXSemana} onChange={setTradesXSemana} min={1} max={30} step={1}/>
        <Slider label={lang === 'en' ? 'Active weeks / year' : 'Semanas activas / año'} value={semanasXAnio} onChange={setSemanasXAnio} min={10} max={52} step={1}/>
        <div style={{ borderRadius: 10, padding: '12px 14px', background: isPositive ? 'rgba(16,185,129,0.08)' : 'rgba(244,63,94,0.08)', border: `1px solid ${isPositive ? 'rgba(16,185,129,0.3)' : 'rgba(244,63,94,0.3)'}` }}>
          <p style={{ fontSize: 10, fontWeight: 700, color: isPositive ? '#10b981' : '#f43f5e', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>
            {isPositive ? (lang === 'en' ? '✅ Edge system' : '✅ Sistema con ventaja') : (lang === 'en' ? '❌ No edge' : '❌ Sistema sin ventaja')}
          </p>
          {[
            { label: t('expectation', lang), value: `${expR >= 0 ? '+' : ''}${expR.toFixed(3)} R`, color: isPositive ? '#10b981' : '#f43f5e' },
            { label: lang === 'en' ? 'In dollars per trade' : 'En dólares por trade', value: `${expDolar >= 0 ? '+' : ''}${usd(expDolar)}`, color: isPositive ? '#10b981' : '#f43f5e' },
            { label: lang === 'en' ? 'Break-even WR' : 'Break-even WR', value: `${(1/(1+rr)*100).toFixed(1)}%`, color: 'var(--text2)' },
            { label: lang === 'en' ? 'Break-even min RR' : 'Break-even RR mín.', value: `${((1-wr)/wr).toFixed(2)}:1`, color: 'var(--text2)' },
          ].map(r => (
            <div key={r.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 }}>
              <span style={{ fontSize: 10, color: 'var(--text3)' }}>{r.label}</span>
              <span style={{ fontSize: 12, fontWeight: 800, color: r.color }}>{r.value}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
          {[
            { label: t('per_week', lang), value: xSemana, sub: `${tradesXSemana} trades · ${winsXSemana.toFixed(1)}W / ${lossesXSemana.toFixed(1)}L` },
            { label: t('per_month', lang), value: xMes, sub: `~${(tradesXSemana * semanasXAnio / 12).toFixed(0)} trades / ${lang === 'en' ? 'month' : 'mes'}` },
            { label: t('per_year', lang), value: xAnio, sub: `${semanasXAnio} ${lang === 'en' ? 'active weeks' : 'semanas activas'}` },
          ].map(s => (
            <div key={s.label} style={{ background: 'var(--surface)', border: `1px solid ${s.value >= 0 ? 'rgba(16,185,129,0.2)' : 'rgba(244,63,94,0.2)'}`, borderRadius: 14, padding: '18px 20px' }}>
              <p style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 8 }}>{s.label}</p>
              <p style={{ fontSize: 28, fontWeight: 900, color: s.value >= 0 ? '#10b981' : '#f43f5e', marginBottom: 4 }}>{s.value >= 0 ? '+' : ''}{usd(s.value)}</p>
              <p style={{ fontSize: 10, color: 'var(--text3)' }}>{s.sub}</p>
            </div>
          ))}
        </div>

        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 14, padding: '18px 20px' }}>
          <p style={{ fontSize: 13, fontWeight: 700, color: 'var(--text1)', marginBottom: 14 }}>{lang === 'en' ? 'Breakdown per typical week' : 'Desglose por semana típica'}</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
            {[
              { label: t('total_trades', lang), value: tradesXSemana, color: 'var(--text1)', fmt: (v: number) => String(v) },
              { label: t('winning_trades', lang), value: winsXSemana, color: '#10b981', fmt: (v: number) => v.toFixed(1) },
              { label: t('gross_won', lang), value: brutoBruto, color: '#10b981', fmt: (v: number) => usd(v) },
              { label: t('gross_lost', lang), value: brutoLoss, color: '#f43f5e', fmt: (v: number) => '-' + usd(v) },
            ].map(s => (
              <div key={s.label} style={{ background: 'var(--surface2)', borderRadius: 10, padding: '12px 14px' }}>
                <p style={{ fontSize: 10, color: 'var(--text3)', marginBottom: 6 }}>{s.label}</p>
                <p style={{ fontSize: 18, fontWeight: 800, color: s.color }}>{s.fmt(s.value)}</p>
              </div>
            ))}
          </div>
        </div>

        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 14, overflow: 'hidden' }}>
          <div style={{ padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
            <p style={{ fontSize: 14, fontWeight: 700, color: 'var(--text1)' }}>{lang === 'en' ? '12-month projection' : 'Proyección mes a mes — 12 meses'}</p>
            <p style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2 }}>{lang === 'en' ? `Based on ${(tradesXSemana * semanasXAnio / 12).toFixed(0)} trades/month avg` : `Basado en ${(tradesXSemana * semanasXAnio / 12).toFixed(0)} trades/mes promedio`}</p>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', fontSize: 12, borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--surface2)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                  {[lang === 'en' ? 'Month' : 'Mes', lang === 'en' ? 'Trades' : 'Trades', lang === 'en' ? 'Gross won' : 'Ganado bruto', lang === 'en' ? 'Gross lost' : 'Perdido bruto', lang === 'en' ? 'Net' : 'Neto del mes', lang === 'en' ? 'Cumulative' : 'Acumulado'].map((h, i) => (
                    <th key={h} style={{ padding: '10px 14px', color: 'var(--text3)', fontWeight: 600, textAlign: i === 0 ? 'left' : 'right', fontSize: 11 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {meses.map((row, i) => (
                  <tr key={row.m} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', background: i % 2 === 0 ? 'rgba(255,255,255,0.015)' : 'transparent' }}>
                    <td style={{ padding: '10px 14px', fontWeight: 700, color: 'var(--text2)' }}>{lang === 'en' ? `Month ${row.m}` : `Mes ${row.m}`}</td>
                    <td style={{ padding: '10px 14px', textAlign: 'right', color: 'var(--text3)' }}>{row.trades}</td>
                    <td style={{ padding: '10px 14px', textAlign: 'right', color: '#10b981', fontWeight: 600 }}>{usd(row.ganancias)}</td>
                    <td style={{ padding: '10px 14px', textAlign: 'right', color: '#f43f5e', fontWeight: 600 }}>-{usd(row.perdidas)}</td>
                    <td style={{ padding: '10px 14px', textAlign: 'right', fontWeight: 800, color: row.neto >= 0 ? '#10b981' : '#f43f5e' }}>{row.neto >= 0 ? '+' : ''}{usd(row.neto)}</td>
                    <td style={{ padding: '10px 14px', textAlign: 'right', fontWeight: 900, color: row.acumulado >= 0 ? '#60a5fa' : '#f43f5e' }}>{row.acumulado >= 0 ? '+' : ''}{usd(row.acumulado)}</td>
                  </tr>
                ))}
                <tr style={{ background: 'rgba(59,130,246,0.08)', borderTop: '1px solid rgba(59,130,246,0.2)' }}>
                  <td style={{ padding: '12px 14px', fontWeight: 800, color: 'var(--text1)' }}>{lang === 'en' ? 'TOTAL YEAR' : 'TOTAL AÑO'}</td>
                  <td style={{ padding: '12px 14px', textAlign: 'right', fontWeight: 800, color: 'var(--text1)' }}>{meses.reduce((a, r) => a + r.trades, 0)}</td>
                  <td style={{ padding: '12px 14px', textAlign: 'right', fontWeight: 800, color: '#10b981' }}>{usd(meses.reduce((a, r) => a + r.ganancias, 0))}</td>
                  <td style={{ padding: '12px 14px', textAlign: 'right', fontWeight: 800, color: '#f43f5e' }}>-{usd(meses.reduce((a, r) => a + r.perdidas, 0))}</td>
                  <td style={{ padding: '12px 14px', textAlign: 'right', fontWeight: 900, fontSize: 14, color: xAnio >= 0 ? '#10b981' : '#f43f5e' }}>{xAnio >= 0 ? '+' : ''}{usd(xAnio)}</td>
                  <td style={{ padding: '12px 14px', textAlign: 'right', fontWeight: 900, fontSize: 14, color: '#93c5fd' }}>{xAnio >= 0 ? '+' : ''}{usd(xAnio)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}

// ══════════════════════════════════════════════════════════════════════════════
// 5. DRAWDOWN RECOVERY
// ══════════════════════════════════════════════════════════════════════════════
function DrawdownCalc({ lang }: { lang: Lang }) {
  const [capital, setCapital] = useState('100000')
  const [dd, setDd] = useState(20)

  const cap = parseFloat(capital) || 0
  const ddFrac = dd / 100
  const perdida = cap * ddFrac
  const restante = cap - perdida
  const recuperacion = ddFrac > 0 ? (ddFrac / (1 - ddFrac)) * 100 : 0
  const recuperacionUSD = restante * (recuperacion / 100)
  const NIVELES = [5, 10, 15, 20, 25, 30, 40, 50, 60, 75]

  const card: React.CSSProperties = { background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 12, padding: '16px 18px' }

  function rColor(pct: number) {
    if (pct <= 15) return '#10b981'
    if (pct <= 30) return '#f59e0b'
    if (pct <= 60) return '#f97316'
    return '#f43f5e'
  }

  function difficultyLabel(rec: number) {
    if (rec <= 15) return t('dd_low', lang)
    if (rec <= 30) return t('dd_moderate', lang)
    if (rec <= 60) return t('dd_high', lang)
    if (rec <= 100) return t('dd_very_high', lang)
    return t('dd_extreme', lang)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ background: 'var(--surface)', border: '1px solid rgba(244,63,94,0.2)', borderRadius: 16, padding: '24px 28px' }}>
        <p style={{ fontSize: 13, fontWeight: 700, color: '#f43f5e', marginBottom: 20, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
          🔢 {t('dd_title', lang)}
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
          <div>
            <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: 8 }}>{t('dd_capital', lang)}</label>
            <input type="number" min="0" step="1000" value={capital} onChange={e => setCapital(e.target.value)}
              style={{ width: '100%', background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 10, padding: '10px 14px', fontSize: 15, fontWeight: 700, color: 'var(--text1)', outline: 'none', boxSizing: 'border-box' }} placeholder="100000" />
          </div>
          <div>
            <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: 8 }}>
              {t('dd_slider', lang)}: <span style={{ color: '#f43f5e' }}>{dd}%</span>
            </label>
            <input type="range" min="1" max="90" value={dd} onChange={e => setDd(parseInt(e.target.value))}
              style={{ width: '100%', accentColor: '#f43f5e', cursor: 'pointer', height: 6 }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: 'var(--text3)', marginTop: 4 }}>
              <span>1%</span><span>45%</span><span>90%</span>
            </div>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 14 }}>
          {[
            { label: t('dd_lost', lang), value: cap > 0 ? `-$${perdida.toLocaleString('en-US', {maximumFractionDigits:0})}` : '—', color: '#f43f5e' },
            { label: t('dd_remaining', lang), value: cap > 0 ? `$${restante.toLocaleString('en-US', {maximumFractionDigits:0})}` : '—', color: '#f59e0b' },
            { label: t('dd_pct_needed', lang), value: `${recuperacion.toFixed(1)}%`, color: rColor(recuperacion) },
            { label: t('dd_usd_needed', lang), value: cap > 0 ? `$${recuperacionUSD.toLocaleString('en-US', {maximumFractionDigits:0})}` : '—', color: rColor(recuperacion) },
          ].map(k => (
            <div key={k.label} style={card}>
              <p style={{ fontSize: 10, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.05em', margin: '0 0 6px' }}>{k.label}</p>
              <p style={{ fontSize: 22, fontWeight: 900, color: k.color, margin: 0 }}>{k.value}</p>
            </div>
          ))}
        </div>
        {dd >= 10 && (
          <div style={{ marginTop: 16, padding: '12px 16px', borderRadius: 10, background: `${rColor(recuperacion)}12`, border: `1px solid ${rColor(recuperacion)}30` }}>
            <p style={{ fontSize: 13, color: rColor(recuperacion), fontWeight: 600, margin: 0 }}>
              {dd <= 15 && t('dd_insight_low', lang)}
              {dd > 15 && dd <= 30 && t('dd_insight_mid', lang)}
              {dd > 30 && dd <= 50 && t('dd_insight_high', lang)}
              {dd > 50 && t('dd_insight_critical', lang)}
            </p>
          </div>
        )}
      </div>

      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 16, padding: '24px 28px' }}>
        <p style={{ fontSize: 13, fontWeight: 700, color: 'var(--text1)', marginBottom: 16 }}>{t('dd_ref_title', lang)}</p>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                {[t('dd_col_dd', lang), t('dd_col_lost', lang), t('dd_col_remaining', lang), t('dd_col_recovery', lang), t('dd_col_difficulty', lang)].map(h => (
                  <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.05em', background: 'var(--surface2)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {NIVELES.map((pct, i) => {
                const frac = pct / 100
                const rec = (frac / (1 - frac)) * 100
                const isSelected = pct === dd
                const color = rColor(rec)
                return (
                  <tr key={pct} onClick={() => setDd(pct)} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', background: isSelected ? `${color}10` : i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.015)', cursor: 'pointer', transition: 'background .15s' }}>
                    <td style={{ padding: '10px 14px', fontWeight: 800, color }}>{pct}%</td>
                    <td style={{ padding: '10px 14px', color: '#f43f5e', fontWeight: 600 }}>{cap > 0 ? `-$${(cap * frac).toLocaleString('en-US', {maximumFractionDigits:0})}` : `${pct}%`}</td>
                    <td style={{ padding: '10px 14px', color: 'var(--text2)' }}>{cap > 0 ? `$${(cap * (1 - frac)).toLocaleString('en-US', {maximumFractionDigits:0})}` : `${(100 - pct)}%`}</td>
                    <td style={{ padding: '10px 14px' }}><span style={{ fontSize: 15, fontWeight: 900, color }}>{rec.toFixed(1)}%</span></td>
                    <td style={{ padding: '10px 14px' }}><span style={{ fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 6, background: `${color}15`, color, border: `1px solid ${color}30` }}>{difficultyLabel(rec)}</span></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <p style={{ fontSize: 11, color: 'var(--text3)', marginTop: 12 }}>{t('dd_click_hint', lang)}</p>
      </div>
    </div>
  )
}

// ══════════════════════════════════════════════════════════════════════════════
// MAIN
// ══════════════════════════════════════════════════════════════════════════════
type Tab = 'compound' | 'equity' | 'parciales' | 'proyeccion' | 'drawdown'

export default function Home() {
  const [lang, setLang] = useState<Lang>('es')
  const [tab, setTab] = useState<Tab>('drawdown')

  const TABS: { key: Tab; label: string }[] = [
    { key: 'compound',   label: t('tab_compound', lang) },
    { key: 'equity',     label: t('tab_equity', lang) },
    { key: 'parciales',  label: t('tab_parciales', lang) },
    { key: 'proyeccion', label: t('tab_proyeccion', lang) },
    { key: 'drawdown',   label: t('tab_drawdown', lang) },
  ]

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>

      {/* Nav */}
      <nav style={{ position: 'sticky', top: 0, zIndex: 50, background: 'rgba(8,12,20,0.95)', backdropFilter: 'blur(16px)', borderBottom: '1px solid rgba(99,119,180,0.15)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '12px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <p style={{ fontSize: 16, fontWeight: 900, color: '#f1f5f9', margin: 0 }}>📊 {t('title', lang)}</p>
            <p style={{ fontSize: 11, color: 'var(--text3)', margin: '2px 0 0' }}>{t('subtitle', lang)}</p>
          </div>
          <button onClick={() => setLang(l => l === 'es' ? 'en' : 'es')} style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '8px 16px', borderRadius: 9, fontSize: 13, fontWeight: 700,
            background: 'var(--surface)', border: '1px solid var(--border)',
            color: 'var(--text2)', cursor: 'pointer', transition: 'all .2s',
          }}>
            {lang === 'es' ? '🇺🇸' : '🇨🇴'} {t('lang_toggle', lang)}
          </button>
        </div>
      </nav>

      {/* Content */}
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '28px 20px', display: 'flex', flexDirection: 'column', gap: 24 }}>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 6, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: 6, width: 'fit-content', flexWrap: 'wrap' }}>
          {TABS.map(tp => (
            <button key={tp.key} onClick={() => setTab(tp.key)} style={{
              padding: '9px 18px', borderRadius: 8, fontSize: 13, fontWeight: 600,
              cursor: 'pointer', border: 'none', transition: 'all .2s',
              background: tab === tp.key ? 'linear-gradient(135deg,rgba(59,130,246,0.2),rgba(99,102,241,0.15))' : 'transparent',
              color: tab === tp.key ? '#93c5fd' : 'var(--text3)',
              boxShadow: tab === tp.key ? 'inset 0 0 0 1px rgba(59,130,246,0.3)' : 'none',
            }}>
              {tp.label}
            </button>
          ))}
        </div>

        {/* Calculator */}
        {tab === 'compound'   && <CompoundCalc lang={lang} />}
        {tab === 'equity'     && <EquitySimulator lang={lang} />}
        {tab === 'parciales'  && <ParcialCalc lang={lang} />}
        {tab === 'proyeccion' && <ProyeccionCalc lang={lang} />}
        {tab === 'drawdown'   && <DrawdownCalc lang={lang} />}
      </div>

      {/* Footer */}
      <footer style={{ textAlign: 'center', padding: '24px 20px', color: 'var(--text3)', fontSize: 12, borderTop: '1px solid rgba(99,119,180,0.1)', marginTop: 40 }}>
        {lang === 'es' ? 'Calculadoras de Trading — Uso educativo' : 'Trading Calculators — Educational use only'}
      </footer>
    </div>
  )
}
